# /// script
# dependencies = [
#   "unsloth",
#   "transformers",
#   "peft",
#   "trl",
#   "datasets",
#   "pandas",
#   "torch",
#   "accelerate",
#   "huggingface-hub",
#   "comet_ml",
#   "fire>=0.7.1",
# ]
# ///

import unsloth
import torch
import os
from datasets import load_dataset, Dataset
from peft import PeftModel, PeftConfig
import pandas as pd
import comet_ml
import logging as log
from unsloth import FastLanguageModel
from trl import SFTTrainer
from transformers import TrainingArguments
import fire

os.environ["PYTORCH_CUDA_ALLOC_CONF"] = "expandable_segments:True"

print("PyTorch version:", torch.__version__)
print("CUDA available:", torch.cuda.is_available())
print("CUDA version:", torch.version.cuda)

if torch.cuda.is_available():
    print("GPU device:", torch.cuda.get_device_name(0))
    print("Number of GPUs:", torch.cuda.device_count())
    print("Current GPU:", torch.cuda.current_device())
else:
    print("⚠️ No GPU detected!")


PROMPT = """TASK: Convert the given question to SQL based on the schema, foreign and primary key details provided below.
        ### SCHEMA
        {schema}
        ### PRIMARY KEY
        {primary_key}
        ### FOREIGH KEY
        {foreign_key}
        ### Question
        {question}
        ### SQL
        {sql_query}
"""

def format_dataset(row):
    """
    Format the whole dataset into a question answer format so that we can finetune data on that dataset
    this functions format the current dataset into a question and answer format like the PROMPT
    """
    formated_prompt = PROMPT.format(
        schema=row["schema"], 
        primary_key=row["primary_keys"], 
        foreign_key=row["foreign_keys"], 
        question=row["question"], 
        sql_query=row["query"]
        )

    return formated_prompt
def train_model(
        #---Model Parameters ---#
       
        training_dataset,
        validation_dataset
) -> None:
    
    ##parmaters for training\
    model_name= "Qwen/Qwen2.5-Coder-7B-Instruct"
    load_in_4bit: bool =True
    #---LORA parameters___#
    lora_r: int = 32 ##RAnk of lora matrics
    lora_alpha: int = 16 #Scaling factor for LORA
    lora_dropout: float= 0.0 ##Dropout for LORA layers,
    #---TrainingParamters---#
    output_dir: str = "outputs"
    hub_model_id: str = "gokul99/Qwen2.5-Coder-7B-Instruct-text-to-sql-finetune"
    max_seq_length: int = 1024
    batch_size: int =1
    gradiant_accumulation_steps: int = 16
    learning_rate: float = 2e-4
    num_train_epochs: int = 1
    max_steps: int = -1
    log.info("=======================================================")
    log.info("        STARING QLORA FINETUNING EXPERINEMENT (SFT)")
    log.info("========================================================")
    ##Loading model
    model, tokenizer = FastLanguageModel.from_pretrained(
        model_name=model_name,
        max_seq_length=max_seq_length,
        dtype=None, #Auto detect hardware capability (BF16 for A100/H10/A10G)
        load_in_4bit=load_in_4bit
    )

    log.info("Adding LORA adapters to the quantized model")
    model = FastLanguageModel.get_peft_model(
        model=model,
        r=lora_r,
        target_modules=["q_proj", "k_proj", "v_proj", "o_proj", "gate_proj", "up_proj","down_proj"],
        lora_alpha=lora_alpha,
        bias="none",
        use_gradient_checkpointing="unsloth", #Reduces VRAM by re-calculatinf activations,
        random_state=3407,
        use_rslora=False,
        loftq_config=None
    )
    log.info("Model prepared for QLORA training")

    training_args = TrainingArguments(
        gradient_checkpointing=True,
        output_dir=output_dir,
        per_device_eval_batch_size=batch_size,
        gradient_accumulation_steps=gradiant_accumulation_steps,
        warmup_steps=100,
        learning_rate=learning_rate,
        num_train_epochs=num_train_epochs,
        max_steps=max_steps,

        #Optimization settings
        #Paged Adamw is often used in QLoRA to handle OOM spikes by offloading to CPU RAM
        fp16=not torch.cuda.is_bf16_supported(),
        bf16 = torch.cuda.is_bf16_supported(),
        optim = "adamw_8bit",
        weight_decay=0.01,
        #Evaluation
        eval_strategy="steps",
        eval_steps=100,

        #logging & saving
        logging_steps=2,
        save_strategy="no",
        report_to=["comet_ml"],
        seed=3407
    )

    trainer = SFTTrainer(
        model=model,
        tokenizer=tokenizer,
        train_dataset=training_dataset,
        eval_dataset=validation_dataset,
        dataset_text_field="text",
        max_seq_length=max_seq_length,
        dataset_num_proc=min(8, os.cpu_count() -2),
        args=training_args
    )

    log.info("Starting training loop")
    gpu_stats = torch.cuda.get_device_properties(0)
    start_gpu_memory= torch.cuda.memory_allocated() / 1024**3

    log.info(f"GPU: {gpu_stats.name}")
    log.info(f"Total VRAM Available: {gpu_stats.total_memory / 1024**3:.25} GB")
    trainser_stats = trainer.train()
    end_gpu_memory = torch.cuda.memory_allocated() / 1024**3
    peak_gpu_memory = torch.cuda.max_memory_allocated() / 1024**3

    log.info(f"Training Complete: Final loss: {trainser_stats.training_loss:.4f}")
    log.info(f"Peak VRAM Used: {peak_gpu_memory:.2f} GB")

    log.info("Trianing completed")
     # --------------------------------------------------------------------------
    # STEP 5: SAVE & PUSH FULL MODEL (MERGED)
    # --------------------------------------------------------------------------
    # In QLoRA, we usually save just adapters. However, to deploy easily,
    # we can merge the adapters back into the base model weights.
    # We save as 'merged_16bit' to ensure compatibility with all HF tools.
    # --------------------------------------------------------------------------
    log.info(f"Merging and pushing FULL model to Hugging Face Hub: {hub_model_id}...")
    
    # Save the merged model in 16-bit precision
    model.push_to_hub_merged(
        hub_model_id, 
        tokenizer, 
        save_method = "merged_16bit",
        # token = os.environ.get("HF_TOKEN"), # Unsloth picks this up automatically from env
    )
    
    log.info("Push complete! The FULL merged model is now available on the Hub.")
    log.info(f"You can load it normally with: AutoModelForCausalLM.from_pretrained('{hub_model_id}')")
    
def main():
    sql_dataset = load_dataset("xlangai/spider")
    sql_schema = load_dataset("richardr1126/spider-schema")
    print(len(sql_schema["train"]), len(sql_dataset["train"]))

    ####preparing dataset for finetuning
    train_df = pd.DataFrame(sql_dataset["train"])
    val_df = pd.DataFrame(sql_dataset["validation"])

    sql_schema_df = pd.DataFrame(sql_schema["train"])
    sql_schema_df = sql_schema_df.rename(columns={
    'Schema (values (type))': 'schema',
    'Primary Keys': 'primary_keys',
    'Foreign Keys': 'foreign_keys'
    })

    ##Have to merge the schema_df with train and val_df inorder to create a training dataset so that the dataset will have schema, primarykey, foreign key details
    train_df_merged = train_df.merge(sql_schema_df, on="db_id", how="left")
    val_df_merged = val_df.merge(sql_schema_df, on="db_id", how="left")

    missing_traind_df_data = train_df_merged["schema"].isna().sum()
    missing_val = val_df_merged["schema"].isna().sum()

    if missing_traind_df_data > 0 or missing_val > 0:
        print(f"Missing schemas - Train: {missing_traind_df_data}, val: {missing_traind_df_data}")
    else:
        print("All examples have schemas")
    
    train_df_merged["text"] = train_df_merged.apply(format_dataset, axis=1)
    val_df_merged["text"] = val_df_merged.apply(format_dataset, axis=1)

    formated_train_dataset = Dataset.from_pandas(train_df_merged[["text"]])
    formated_val_dataset = Dataset.from_pandas(val_df_merged[["text"]])
    train_model(training_dataset=formated_train_dataset, validation_dataset=formated_val_dataset)






if __name__ == "__main__":
    fire.Fire(main)
