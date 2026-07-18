from sqlalchemy import inspect
from .engine_manager import get_engine

_schema_cache: dict[str, str] = {}

def sql_type_to_training_type(sql_type) -> str:
    """Map SQLAlchemy column types to the Spider-schema vocabulary (number/text)."""
    type_str = str(sql_type).upper()
    if any(t in type_str for t in ("INT", "REAL", "NUMERIC", "FLOAT", "DECIMAL", "DOUBLE")):
        return "number"
    return "text"  # VARCHAR, TEXT, CHAR, and anything else falls back to text


def get_schema_context(db_id: str) -> tuple[str, str, str]:
    if db_id in _schema_cache:
        return _schema_cache[db_id]

    inspector = inspect(get_engine(db_id))
    schema_lines = []
    pk_entries = []
    fk_entries = []

    for table in inspector.get_table_names():
        cols = inspector.get_columns(table)
        pks = inspector.get_pk_constraint(table)['constrained_columns']
        fks = inspector.get_foreign_keys(table)

        col_defs = [f"{c['name']} ({sql_type_to_training_type(c['type'])})" for c in cols]
        schema_lines.append(f"{table} : " + " , ".join(col_defs))

        pk_entries += [f"{table} : {pk}" for pk in pks]
        fk_entries += [
            f"{table} : {fk['constrained_columns'][0]} equals {fk['referred_table']} : {fk['referred_columns'][0]}"
            for fk in fks
        ]

    schema_str = " | ".join(schema_lines)
    pk_str = " | ".join(pk_entries)
    fk_str = " | ".join(fk_entries)

    _schema_cache[db_id] = (schema_str, pk_str, fk_str)
    return _schema_cache[db_id]