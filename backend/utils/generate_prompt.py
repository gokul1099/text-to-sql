from .schema_provider import get_schema_context

def build_prompt(db_id:str, question:str) -> str:
    schema_str, pk_str, fk_str = get_schema_context(db_id)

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
    full_template= PROMPT.format(schema= schema_str, primary_key=pk_str,question=question, foreign_key=fk_str, sql_query="")
    cutoff = full_template.rindex("### SQL")
    prompt = full_template[:cutoff + len("### SQL")]
    return prompt

