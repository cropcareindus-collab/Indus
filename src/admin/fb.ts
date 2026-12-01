// Firebase for the admin only (lazy chunk). Same project, collections and rules as the old site.
import { initializeApp, getApps } from 'firebase/app'
import { getAuth, connectAuthEmulator } from 'firebase/auth'
import { getFirestore, connectFirestoreEmulator, doc, getDoc } from 'firebase/firestore'
import type { User } from 'firebase/auth'

const EMU = import.meta.env.VITE_USE_EMULATORS === '1'
const env = import.meta.env as Record<string, string | undefined>
const config = {
  apiKey: env.VITE_FIREBASE_API_KEY || 'AIzaSyCOCzyOpTcAb3lG1HS_3KKKSUF2--uMqAE',
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || 'indas-agri-seeds-ind-pvt-ltd.firebaseapp.com',
  projectId: env.VITE_FIREBASE_PROJECT_ID || (EMU ? 'demo-indus' : 'indas-agri-seeds-ind-pvt-ltd'),
  appId: env.VITE_FIREBASE_APP_ID || '1:929613596851:web',
}

export const app = getApps()[0] ?? initializeApp(config)
export const auth = getAuth(app)
export const db = getFirestore(app)
if (EMU && !(globalThis as { __iccEmu?: boolean }).__iccEmu) {
  (globalThis as { __iccEmu?: boolean }).__iccEmu = true
  connectAuthEmulator(auth, `http://${env.VITE_AUTH_EMULATOR_HOST || '127.0.0.1:9099'}`, { disableWarnings: true })
  const [h, p] = (env.VITE_FIRESTORE_EMULATOR_HOST || '127.0.0.1:8080').split(':')
  connectFirestoreEmulator(db, h, Number(p))
}

/** Must match isSuperAdminEmail() in firestore.rules. */
export const SUPER_EMAILS = ['admin@induscropcare.com', 'info@induscropcare.com', 'indusagriseedspl@gmail.com']
export type Role = 'superadmin' | 'admin' | 'editor' | null

/** Same decision as isAdmin()/isSuperAdmin() in the rules. */
export async function roleOf(u: User): Promise<Role> {
  if (u.email && SUPER_EMAILS.includes(u.email.toLowerCase())) return 'superadmin'
  const t = await u.getIdTokenResult()
  if (t.claims.admin === true) return 'superadmin'
  try {
    const s = await getDoc(doc(db, 'adminUsers', u.uid))
    const d = s.data()
    if (!d || d.disabled === true) return null
    return ['admin', 'superadmin', 'editor'].includes(d.role) ? d.role : null
  } catch { return null }
}
