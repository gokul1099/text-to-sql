from sqlalchemy import create_engine
from .db_registry import REGISTERD_DBS

_engines: dict[str, "Engine"] = {}

def get_engine(db_id: str):
    if db_id not in REGISTERD_DBS:
        raise ValueError(f"Unknown datbase id: {db_id}")
    if db_id not in _engines:
        info = REGISTERD_DBS[db_id]
        uri= f"sqlite:///file:{info.file_path}?mode=ro&uri=true"
        _engines[db_id] = create_engine(uri, connect_args={"check_same_thread": False})
    return _engines[db_id]
