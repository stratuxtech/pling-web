/**
 * Lista de espera SIN backend (prototipo): todo vive en localStorage. Los
 * referidos cuentan de verdad entre tiendas anotadas en el mismo navegador;
 * entre dispositivos distintos se muestran con la simulación de demo.
 */
export type Signup = {
  name: string;
  tiktok: string;
  sells: string;
  lives: string;
  sales: string;
  city: string;
  email: string;
  phone: string;
  /** Código de quien invitó (vacío si llegó sola). */
  invitedBy: string;
};

export type Store = Signup & { code: string; referrals: string[] };

export type Waitlist = { current: string | null; stores: Store[] };

const KEY = "pling-lista-v1";
const EMPTY = JSON.stringify({ current: null, stores: [] } satisfies Waitlist);
/** Sin 0/O ni 1/I/L: el código se dicta y se escribe a mano. */
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export const CODE_PATTERN = "[A-HJKMNP-Z2-9]{6}";

/** Respaldo si el navegador bloquea localStorage (modo privado estricto). */
let memory = EMPTY;
const listeners = new Set<() => void>();

export function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

/** Texto crudo (estable entre renders) para useSyncExternalStore. */
export function getSnapshot(): string {
  try {
    return localStorage.getItem(KEY) ?? memory;
  } catch {
    return memory;
  }
}

export const getServerSnapshot = () => EMPTY;

export function parse(raw: string): Waitlist {
  try {
    const data = JSON.parse(raw) as Waitlist;
    return Array.isArray(data.stores) ? data : JSON.parse(EMPTY);
  } catch {
    return JSON.parse(EMPTY);
  }
}

function save(data: Waitlist) {
  memory = JSON.stringify(data);
  try {
    localStorage.setItem(KEY, memory);
  } catch {
    /* queda en memoria */
  }
  listeners.forEach((l) => l());
}

function newCode(taken: Store[]) {
  let code = "";
  do {
    code = Array.from(crypto.getRandomValues(new Uint32Array(6)), (n) => ALPHABET[n % ALPHABET.length]).join("");
  } while (taken.some((s) => s.code === code));
  return code;
}

/** Anota la tienda. Devuelve false si el correo ya estaba: cada tienda cuenta una sola vez. */
export function register(signup: Signup): boolean {
  const data = parse(getSnapshot());
  const email = signup.email.trim().toLowerCase();
  if (data.stores.some((s) => s.email === email)) return false;

  const store: Store = { ...signup, name: signup.name.trim(), email, code: newCode(data.stores), referrals: [] };
  data.stores.find((s) => s.code === store.invitedBy)?.referrals.push(store.name);
  data.stores.push(store);
  data.current = store.code;
  save(data);
  return true;
}

export function addReferral(code: string, friend: string) {
  const data = parse(getSnapshot());
  data.stores.find((s) => s.code === code)?.referrals.push(friend);
  save(data);
}

/** Vuelve al formulario sin borrar las tiendas anotadas. */
export function startOver() {
  save({ ...parse(getSnapshot()), current: null });
}

/** Enlace de invitación: es lo que lleva el QR. `de` permite mostrar quién invita. */
export function inviteUrl(origin: string, path: string, store: Pick<Store, "code" | "name">) {
  return `${origin}${path}?ref=${store.code}&de=${encodeURIComponent(store.name)}`;
}
