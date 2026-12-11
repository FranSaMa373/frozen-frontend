/**
 * Usuarios de demostración para el panel "Demo" del login.
 * Solo se usan cuando NEXT_PUBLIC_DEMO_MODE === "true".
 * Los usuarios los crea el seed del backend (una cuenta por rol, más `demo`,
 * que tiene el rol DEMO con todos los permisos).
 */

export interface DemoUser {
  /** Nombre del rol que se muestra en la interfaz */
  role: string
  /** Nombre de usuario en el backend */
  username: string
}

export const DEMO_PASSWORD = "EnigCode123"

/** Usuario con el rol DEMO: ve y puede usar todas las pantallas */
export const FULL_ACCESS_DEMO_USER: DemoUser = {
  role: "Demo (todos los permisos)",
  username: "demo",
}

/** Roles con botón de un clic */
export const FEATURED_DEMO_USERS: DemoUser[] = [
  { role: "Administrador", username: "admin" },
  { role: "Gerente general", username: "gerentegeneral" },
  { role: "Supervisor de producción", username: "supervisorproduccion" },
  { role: "Operario de almacén", username: "operarioalmacen" },
]

/** Resto de los roles, disponibles en el desplegable */
export const OTHER_DEMO_USERS: DemoUser[] = [
  { role: "Gerente de planta", username: "gerenteplanta" },
  { role: "Supervisor de calidad", username: "supervisorcalidad" },
  { role: "Supervisor de almacén", username: "supervisoralmacen" },
  { role: "Operario de producción", username: "operarioproduccion" },
  { role: "Operario de calidad", username: "operariocalidad" },
]

export const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE === "true"
