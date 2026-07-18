export interface ColumnMetadata {
  name: string;
  type: string;
  pk: boolean;
  fk: boolean;
  referredTable?: string | null;
  referredColumn?: string | null;
}

export interface TableMetadata {
  name: string;
  columns: ColumnMetadata[];
}

export interface DatabaseSchema {
  db_id: string;
  tables: TableMetadata[];
}

export interface DatabaseInfo {
  id: string;
  display_name: string;
  file_path?: string;
  dialect?: string;
}
