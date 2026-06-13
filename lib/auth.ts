"use client"

export interface AuthUser {
  id: string
  name: string
  email: string
  role: "admin" | "analyst"
  createdAt: string
}

interface StoredUser extends AuthUser {
  passwordHash: string
  salt: string
}

interface AuthSession {
  userId: string
  expiresAt: number
}

const USERS_KEY = "enova-seo:users"
const SESSION_KEY = "enova-seo:session"
const SESSION_DURATION = 7 * 24 * 60 * 60 * 1000

function bytesToBase64(bytes: Uint8Array) {
  return btoa(String.fromCharCode(...bytes))
}

function base64ToBytes(value: string) {
  return Uint8Array.from(atob(value), (char) => char.charCodeAt(0))
}

function readUsers(): StoredUser[] {
  const stored = window.localStorage.getItem(USERS_KEY)
  if (!stored) return []
  try {
    return JSON.parse(stored) as StoredUser[]
  } catch {
    return []
  }
}

async function hashPassword(password: string, salt: Uint8Array) {
  const material = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    "PBKDF2",
    false,
    ["deriveBits"],
  )
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt, iterations: 120000, hash: "SHA-256" },
    material,
    256,
  )
  return bytesToBase64(new Uint8Array(bits))
}

function publicUser(user: StoredUser): AuthUser {
  const { passwordHash: _passwordHash, salt: _salt, ...safeUser } = user
  return safeUser
}

export async function registerUser(name: string, email: string, password: string) {
  const normalizedEmail = email.trim().toLowerCase()
  const users = readUsers()

  if (users.some((user) => user.email === normalizedEmail)) {
    throw new Error("Ya existe una cuenta con este correo.")
  }

  const salt = crypto.getRandomValues(new Uint8Array(16))
  const user: StoredUser = {
    id: crypto.randomUUID(),
    name: name.trim(),
    email: normalizedEmail,
    role: users.length === 0 ? "admin" : "analyst",
    createdAt: new Date().toISOString(),
    salt: bytesToBase64(salt),
    passwordHash: await hashPassword(password, salt),
  }

  window.localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]))
  createSession(user.id)
  return publicUser(user)
}

export async function loginUser(email: string, password: string) {
  const user = readUsers().find((candidate) => candidate.email === email.trim().toLowerCase())
  if (!user) throw new Error("Correo o contraseña incorrectos.")

  const candidateHash = await hashPassword(password, base64ToBytes(user.salt))
  if (candidateHash !== user.passwordHash) {
    throw new Error("Correo o contraseña incorrectos.")
  }

  createSession(user.id)
  return publicUser(user)
}

function createSession(userId: string) {
  const session: AuthSession = { userId, expiresAt: Date.now() + SESSION_DURATION }
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session))
}

export function getCurrentUser(): AuthUser | null {
  const stored = window.localStorage.getItem(SESSION_KEY)
  if (!stored) return null

  try {
    const session = JSON.parse(stored) as AuthSession
    if (session.expiresAt <= Date.now()) {
      logoutUser()
      return null
    }
    const user = readUsers().find((candidate) => candidate.id === session.userId)
    return user ? publicUser(user) : null
  } catch {
    logoutUser()
    return null
  }
}

export function logoutUser() {
  window.localStorage.removeItem(SESSION_KEY)
}
