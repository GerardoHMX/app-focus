// Sincronización opcional con cuenta de Google (Firebase Auth + Firestore).
// Si firebase-config.js no está configurado, la app funciona solo en el dispositivo.
import { firebaseConfig } from '../firebase-config.js';

const BASE = 'https://www.gstatic.com/firebasejs/10.12.2/';
let am = null;
let fs = null;
let auth = null;
let db = null;
let current = null;
let timer = null;

export const available = !!(firebaseConfig && firebaseConfig.apiKey);
export const getUser = () => current;

export async function init(onUser) {
  if (!available) return;
  try {
    const { initializeApp } = await import(BASE + 'firebase-app.js');
    am = await import(BASE + 'firebase-auth.js');
    fs = await import(BASE + 'firebase-firestore.js');
    const app = initializeApp(firebaseConfig);
    auth = am.getAuth(app);
    db = fs.getFirestore(app);
    am.getRedirectResult(auth).catch(() => {});
    am.onAuthStateChanged(auth, (u) => { current = u; onUser(u); });
  } catch (e) {
    console.warn('Sincronización no disponible:', e);
  }
}

const standalone = () =>
  matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

export async function signIn() {
  if (!auth) throw new Error('Sin conexión con Firebase');
  const provider = new am.GoogleAuthProvider();
  try {
    await am.signInWithPopup(auth, provider);
  } catch (e) {
    const code = String(e && e.code);
    if (standalone() || code.includes('popup')) return am.signInWithRedirect(auth, provider);
    throw e;
  }
}

export const signOut = () => auth && am.signOut(auth);

export async function pull() {
  const snap = await fs.getDoc(fs.doc(db, 'users', current.uid));
  return snap.exists() ? snap.data() : null;
}

export async function push(data) {
  await fs.setDoc(fs.doc(db, 'users', current.uid), data);
}

export function schedulePush(getData, ms = 3000) {
  if (!current) return;
  clearTimeout(timer);
  timer = setTimeout(() => push(getData()).catch((e) => console.warn(e)), ms);
}
