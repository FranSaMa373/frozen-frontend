"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useAuth } from "@/contexts/auth-context"
import {
  DEMO_PASSWORD,
  FEATURED_DEMO_USERS,
  FULL_ACCESS_DEMO_USER,
  OTHER_DEMO_USERS,
} from "@/lib/demo-users"

type ServerStatus = "waking" | "ready" | "unknown"

const HEALTH_URL = "/api/actuator/health"
const HEALTH_RETRY_MS = 5000
const HEALTH_MAX_ATTEMPTS = 24 // ~2 minutos

const buttonClass =
  "w-full h-11 text-base font-semibold border-primary-300 text-primary-700 hover:bg-primary-50 disabled:opacity-50 disabled:text-primary-300 disabled:border-primary-200"

function Spinner() {
  return (
    <div
      className="w-5 h-5 border-2 border-primary-600 border-t-transparent rounded-full animate-spin"
      aria-hidden="true"
    />
  )
}

export function DemoLoginPanel() {
  const { login, isLoading, clearError } = useAuth()
  const [pendingUser, setPendingUser] = useState<string | null>(null)
  const [selectedUser, setSelectedUser] = useState<string>("")
  const [serverStatus, setServerStatus] = useState<ServerStatus>("waking")

  // Ping al health del backend para despertarlo; nunca bloquea los botones
  useEffect(() => {
    let cancelled = false
    let timer: ReturnType<typeof setTimeout> | undefined
    let attempts = 0

    const ping = async () => {
      attempts++
      try {
        const res = await fetch(HEALTH_URL, { cache: "no-store" })
        if (cancelled) return
        if (res.ok) {
          setServerStatus("ready")
          return
        }
      } catch {
        if (cancelled) return
      }
      if (attempts < HEALTH_MAX_ATTEMPTS) {
        timer = setTimeout(ping, HEALTH_RETRY_MS)
      } else {
        setServerStatus("unknown")
      }
    }

    ping()
    return () => {
      cancelled = true
      if (timer) clearTimeout(timer)
    }
  }, [])

  const busy = isLoading || pendingUser !== null

  const loginAs = async (username: string) => {
    if (!username || busy) return
    clearError()
    setPendingUser(username)
    try {
      // Mismo flujo que el formulario: el contexto maneja errores y la página redirige
      await login({ username, password: DEMO_PASSWORD })
    } catch (err) {
      console.error("Error en login demo:", err)
    } finally {
      setPendingUser(null)
    }
  }

  return (
    <section
      aria-labelledby="demo-panel-title"
      className="bg-surface border-2 border-border rounded-lg p-6 md:p-8 shadow-card space-y-4"
    >
      <div className="space-y-1">
        <h2 id="demo-panel-title" className="text-lg font-bold text-primary-800">
          Demo
        </h2>
        <p className="text-sm text-primary-600">
          Con el usuario Demo ves todo el sistema. Si querés ver cómo lo usa cada
          puesto, entrá con alguno de los otros roles: cada uno ve distintas pantallas.
        </p>
        <p className="text-xs text-primary-500">
          Contraseña de todos los usuarios:{" "}
          <code className="font-mono font-semibold text-primary-700">{DEMO_PASSWORD}</code>
        </p>
      </div>

      <div className="rounded-md p-3 border bg-blue-50 border-blue-200 text-sm text-blue-700 space-y-1">
        <p>
          La primera carga puede tardar alrededor de 1 minuto: el servidor gratuito se está
          despertando.
        </p>
        <p role="status" aria-live="polite" className="font-semibold">
          {serverStatus === "ready" && "Servidor listo"}
          {serverStatus === "waking" && "Despertando el servidor…"}
        </p>
      </div>

      <Button
        type="button"
        className="w-full h-12 text-base font-semibold"
        disabled={busy}
        aria-busy={pendingUser === FULL_ACCESS_DEMO_USER.username}
        onClick={() => loginAs(FULL_ACCESS_DEMO_USER.username)}
      >
        {pendingUser === FULL_ACCESS_DEMO_USER.username ? (
          <span className="flex items-center gap-2">
            <span
              className="w-5 h-5 border-2 border-current border-t-transparent rounded-full animate-spin"
              aria-hidden="true"
            />
            <span>Iniciando sesión...</span>
          </span>
        ) : (
          `Entrar como ${FULL_ACCESS_DEMO_USER.role}`
        )}
      </Button>

      <div className="space-y-3">
        {FEATURED_DEMO_USERS.map((user) => (
          <Button
            key={user.username}
            type="button"
            variant="outline"
            className={buttonClass}
            disabled={busy}
            aria-busy={pendingUser === user.username}
            onClick={() => loginAs(user.username)}
          >
            {pendingUser === user.username ? (
              <span className="flex items-center gap-2">
                <Spinner />
                <span>Iniciando sesión...</span>
              </span>
            ) : (
              `Entrar como ${user.role}`
            )}
          </Button>
        ))}
      </div>

      <div className="space-y-2 pt-2 border-t border-border">
        <Label htmlFor="demo-other-role" className="text-sm font-semibold text-primary-900">
          Otros roles
        </Label>
        <div className="flex gap-2">
          <Select value={selectedUser} onValueChange={setSelectedUser} disabled={busy}>
            <SelectTrigger
              id="demo-other-role"
              className="flex-1 w-full h-11 data-[size=default]:h-11 border-primary-300 text-primary-900"
            >
              <SelectValue placeholder="Elegí un rol" />
            </SelectTrigger>
            <SelectContent>
              {OTHER_DEMO_USERS.map((user) => (
                <SelectItem key={user.username} value={user.username}>
                  {user.role}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            type="button"
            variant="outline"
            className="h-11 px-5 text-base font-semibold border-primary-300 text-primary-700 hover:bg-primary-50 disabled:opacity-50 disabled:text-primary-300 disabled:border-primary-200"
            disabled={busy || !selectedUser}
            aria-busy={pendingUser !== null && pendingUser === selectedUser}
            onClick={() => loginAs(selectedUser)}
          >
            {pendingUser !== null && pendingUser === selectedUser ? (
              <>
                <Spinner />
                <span className="sr-only">Iniciando sesión...</span>
              </>
            ) : (
              "Entrar"
            )}
          </Button>
        </div>
      </div>
    </section>
  )
}
