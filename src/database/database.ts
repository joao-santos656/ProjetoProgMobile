import * as SQLite from 'expo-sqlite';

const DATABASE_NAME = 'autopecas.db';

let db: SQLite.SQLiteDatabase | null = null;

export function getDatabase(): SQLite.SQLiteDatabase {
  if (!db) {
    db = SQLite.openDatabaseSync(DATABASE_NAME);
  }
  return db;
}

export async function initDatabase(): Promise<void> {
  const database = getDatabase();

  await database.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS pecas (
      id             INTEGER PRIMARY KEY AUTOINCREMENT,
      nome           TEXT    NOT NULL,
      codigoOriginal TEXT    NOT NULL DEFAULT '',
      marca          TEXT    NOT NULL DEFAULT '',
      categoria      TEXT    NOT NULL DEFAULT '',
      preco          REAL    NOT NULL CHECK(preco >= 0),
      quantidade     INTEGER NOT NULL CHECK(quantidade >= 0),
      localizacao    TEXT    NOT NULL DEFAULT '',
      descricao      TEXT    NOT NULL DEFAULT '',
      criadoEm       TEXT    NOT NULL DEFAULT (datetime('now'))
    );
  `);
}
