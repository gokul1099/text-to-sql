import os
from pathlib import Path
from sqlalchemy import create_engine, inspect
from pydantic import BaseModel

PREDEFINED_DB_DIR = Path('sample_dbs')

class DBInfo(BaseModel):
    id: str
    display_name: str
    file_path: str
    dialect: str = 'sqlite'

def discover_databases() -> dict[str, DBInfo]:
    """Scan sample dbs folder and registry every .db file found"""

    registry = {}
    for db_file in PREDEFINED_DB_DIR.glob("*.db"):
        db_id = db_file.stem
        registry[db_id] = DBInfo(
            id=db_id,
            display_name=db_id.replace("_", " ").title(),
            file_path=str(db_file.resolve())
        )
    return registry

REGISTERD_DBS: dict[str, DBInfo] = discover_databases()