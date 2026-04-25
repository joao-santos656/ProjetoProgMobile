import { getDatabase } from './database';
import { Peca, PecaInput } from '../types/peca';

export async function getAllPecas(): Promise<Peca[]> {
  const db = getDatabase();
  return db.getAllAsync<Peca>(
    'SELECT * FROM pecas ORDER BY criadoEm DESC;'
  );
}

export async function getPecaById(id: number): Promise<Peca | null> {
  const db = getDatabase();
  const result = await db.getFirstAsync<Peca>(
    'SELECT * FROM pecas WHERE id = ?;',
    [id]
  );
  return result ?? null;
}

export async function searchPecas(query: string): Promise<Peca[]> {
  const db = getDatabase();
  const like = `%${query}%`;
  return db.getAllAsync<Peca>(
    `SELECT * FROM pecas
     WHERE nome LIKE ? OR codigoOriginal LIKE ? OR marca LIKE ? OR categoria LIKE ?
     ORDER BY nome ASC;`,
    [like, like, like, like]
  );
}

export async function insertPeca(input: PecaInput): Promise<number> {
  const db = getDatabase();
  const result = await db.runAsync(
    `INSERT INTO pecas (nome, codigoOriginal, marca, categoria, preco, quantidade, localizacao, descricao)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
    [
      input.nome,
      input.codigoOriginal,
      input.marca,
      input.categoria,
      input.preco,
      input.quantidade,
      input.localizacao,
      input.descricao,
    ]
  );
  return result.lastInsertRowId;
}

export async function updatePeca(id: number, input: PecaInput): Promise<void> {
  const db = getDatabase();
  await db.runAsync(
    `UPDATE pecas
     SET nome = ?, codigoOriginal = ?, marca = ?, categoria = ?,
         preco = ?, quantidade = ?, localizacao = ?, descricao = ?
     WHERE id = ?;`,
    [
      input.nome,
      input.codigoOriginal,
      input.marca,
      input.categoria,
      input.preco,
      input.quantidade,
      input.localizacao,
      input.descricao,
      id,
    ]
  );
}

export async function deletePeca(id: number): Promise<void> {
  const db = getDatabase();
  await db.runAsync('DELETE FROM pecas WHERE id = ?;', [id]);
}
