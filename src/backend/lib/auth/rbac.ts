export type Papel = 'admin' | 'operador'

export function ehAdmin(papel?: Papel | null): boolean {
  return papel === 'admin'
}

export function podeAcessar(
  papel: Papel | null | undefined,
  recurso: 'configuracoes' | 'usuarios' | 'relatorios' | 'crud',
): boolean {
  if (!papel) return false
  if (papel === 'admin') return true
  // Operador: pode CRUD operacional, mas não config/usuários/relatórios sensíveis
  if (papel === 'operador') return recurso === 'crud'
  return false
}
