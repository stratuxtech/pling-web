"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { listaPage, routes } from "@/content/site";
import { getServerSnapshot, getSnapshot, parse, subscribe, CODE_PATTERN, type Signup } from "@/lib/waitlist";
import { getLenis } from "@/components/motion/lenis";
import { Rich } from "@/components/ui/Rich";
import { SignupForm } from "./SignupForm";
import { Dashboard } from "./Dashboard";
import styles from "./Lista.module.css";

const { how, done } = listaPage;
const validCode = new RegExp(`^${CODE_PATTERN}$`);

/**
 * Formulario o panel según haya una tienda anotada en este navegador. Un enlace
 * de invitación (?ref=) siempre abre el formulario con el código ya puesto.
 */
export function Waitlist() {
  const params = useSearchParams();
  const code = (params.get("ref") ?? "").toUpperCase();
  const ref = validCode.test(code) ? code : "";

  const raw = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const data = useMemo(() => parse(raw), [raw]);
  const current = data.stores.find((s) => s.code === data.current);
  const nameOf = (c: string) => data.stores.find((s) => s.code === c)?.name ?? (c === ref ? (params.get("de") ?? "").slice(0, 40) : "");

  const [notified, setNotified] = useState("");
  const [justDone, setJustDone] = useState(false);
  const sectionRef = useRef<HTMLDivElement>(null);

  // Al terminar el formulario: subir al premio y anunciarlo
  useEffect(() => {
    const el = sectionRef.current;
    if (!justDone || !el) return;
    const lenis = getLenis();
    if (lenis) lenis.scrollTo(el, { offset: -104 });
    else el.scrollIntoView();
    el.querySelector<HTMLElement>("[data-done-title]")?.focus({ preventScroll: true });
  }, [justDone]);

  const onDone = (signup: Signup) => {
    setNotified(signup.invitedBy ? nameOf(signup.invitedBy) || done.notifiedFallback : "");
    setJustDone(true);
    // El código ya se usó: sin él, recargar muestra el panel
    if (params.has("ref")) window.history.replaceState(null, "", routes.lista);
  };

  return (
    <div ref={sectionRef}>
      {current && !ref ? (
        <Dashboard store={current} notified={notified} />
      ) : (
        <div className={styles.signup}>
          <SignupForm key={ref} invite={{ code: ref, name: ref ? nameOf(ref) : "" }} onDone={onDone} />
          <aside className={styles.how} aria-labelledby="lista-como">
            <h2 id="lista-como" className={styles.howTitle}>
              {how.title}
            </h2>
            <ol className={styles.howList}>
              {how.steps.map((s, i) => (
                <li key={s.id}>
                  <span className={styles.num} aria-hidden>
                    {i + 1}
                  </span>
                  <h3>{s.title}</h3>
                  <p>
                    <Rich text={s.text} />
                  </p>
                </li>
              ))}
            </ol>
            <p className={styles.hint}>{how.note}</p>
          </aside>
        </div>
      )}
    </div>
  );
}
