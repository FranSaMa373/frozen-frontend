/**
 * Chequeos de rol del lado del cliente.
 *
 * El rol DEMO es un superconjunto de todos los demás: quien lo tiene
 * pasa cualquier chequeo de rol. El backend aplica la misma regla.
 */

export const DEMO_ROLE = "DEMO"

interface WithRoles {
  roles?: readonly string[] | null
}

/**
 * Devuelve true si el usuario tiene el rol pedido o el rol DEMO.
 *
 * @example
 * if (hasRole(user, "ADMIN")) { ... }
 */
export function hasRole(user: WithRoles | null | undefined, role: string): boolean {
  const roles = user?.roles
  if (!roles) return false
  return roles.includes(role) || roles.includes(DEMO_ROLE)
}
