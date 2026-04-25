export interface Peca {
  id: number;
  nome: string;
  codigoOriginal: string;
  marca: string;
  categoria: string;
  preco: number;
  quantidade: number;
  localizacao: string;
  descricao: string;
  criadoEm: string;
}

export type PecaInput = Omit<Peca, 'id' | 'criadoEm'>;

export const CATEGORIAS: string[] = [
  'Filtros',
  'Freios',
  'Suspensão',
  'Motor',
  'Elétrica',
  'Transmissão',
  'Escapamento',
  'Acessórios',
  'Outros',
];
