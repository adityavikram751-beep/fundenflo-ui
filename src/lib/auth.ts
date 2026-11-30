"use client"
/* Demo phone + OTP auth — no backend. The session and known users live in localStorage. */
import { KEYS, load, save, useStored, type PartnerKind, type User, type UserRole } from "./store"

interface KnownUserMeta {
  name: string
  email?: string
  role?: UserRole
  firmName?: string
  firmKind?: PartnerKind
}

type KnownUsers = Record<string, KnownUserMeta>

export function useAuth() {
  const [user, , ready] = useStored<User>(KEYS.user)
  return { user, ready }
}

export const isValidMobile = (m: string) => /^[6-9]\d{9}$/.test(m)
export const maskPhone = (m: string) => `+91 ${m.slice(0, 2)}XXXXX${m.slice(7)}`
export const knownUser = (phone: string) => load<KnownUsers>(KEYS.users)?.[phone] ?? null

export function signIn(
  phone: string,
  name: string,
  email?: string,
  opts?: { role?: UserRole; firmName?: string; firmKind?: PartnerKind },
): User {
  const existing = knownUser(phone)
  const role = opts?.role ?? existing?.role ?? "borrower"
  const firmName = opts?.firmName ?? existing?.firmName
  const firmKind = opts?.firmKind ?? existing?.firmKind
  const user: User = { phone, name, email, role, firmName, firmKind, at: new Date().toISOString() }
  save(KEYS.users, {
    ...(load<KnownUsers>(KEYS.users) ?? {}),
    [phone]: { name, email, role, firmName, firmKind },
  })
  save(KEYS.user, user)
  return user
}

export function switchRole(role: UserRole) {
  const curr = load<User>(KEYS.user)
  if (!curr) return null
  const updated: User = {
    ...curr,
    role,
    firmKind: curr.firmKind ?? (role === "dsa" ? "dsa" : undefined),
    firmName: curr.firmName ?? (role === "dsa" ? `${curr.name.split(" ")[0]} FinServe` : undefined),
  }
  const users = load<KnownUsers>(KEYS.users) ?? {}
  if (users[curr.phone]) {
    save(KEYS.users, {
      ...users,
      [curr.phone]: { ...users[curr.phone], role, firmKind: updated.firmKind, firmName: updated.firmName },
    })
  }
  save(KEYS.user, updated)
  return updated
}

export function signOut() {
  save(KEYS.user, null)
}

/* ---- "login required" modal, opened from anywhere ---- */
let pending: (() => void) | null = null

/** Opens the login dialog; runs `onSuccess` right after a successful login */
export function requestLogin(opts: { reason?: string; onSuccess?: () => void } = {}) {
  pending = opts.onSuccess ?? null
  window.dispatchEvent(new CustomEvent("ff-login-open", { detail: opts.reason }))
}

export function takePendingLoginAction() {
  const fn = pending
  pending = null
  return fn
}

/** Runs `action` now if logged in, otherwise asks for login first */
export function withLogin(user: User | null, action: () => void, reason?: string) {
  if (user) action()
  else requestLogin({ reason, onSuccess: action })
}
