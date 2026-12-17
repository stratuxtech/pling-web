"use client";

import { useEffect, useMemo, useState } from "react";
import { listaPage, routes } from "@/content/site";
import { inviteUrl, startOver, type Store } from "@/lib/waitlist";
import { drawTicket, qrSvg } from "@/lib/ticket";
import { IconWhatsapp } from "@/components/icons";
import button from "@/components/ui/Button.module.css";
import styles from "./Lista.module.css";

const { done } = listaPage;

/** Página de gracias: lo importante es el código y el QR para compartir. */
export function Dashboard({ store }: { store: Store }) {
  const [card, setCard] = useState<{ code: string; src: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const url = useMemo(() => inviteUrl(window.location.origin, routes.lista, store), [store]);
  const qr = useMemo(() => qrSvg(url), [url]);

  // La tarjeta PNG es lo que se guarda; el QR en pantalla es el mismo enlace
  useEffect(() => {
    let alive = true;
    drawTicket({ store: store.name, code: store.code, url }).then((src) => {
      if (alive) setCard({ code: store.code, src });
    });
    return () => {
      alive = false;
    };
  }, [store.code, store.name, url]);

  const ready = card?.code === store.code ? card : null;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(store.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(done.copy, store.code);
    }
  };

  return (
    <div className={styles.dashboard}>
      <section className={`${styles.card} ${styles.share}`} aria-labelledby="lista-codigo">
        <h2 id="lista-codigo" className={styles.codeLabel} data-done-title tabIndex={-1}>
          {done.codeTitle}
        </h2>
        <p className={styles.code}>{store.code}</p>
        <button type="button" className={`${button.btn} ${button.primary} ${button.lg}`} onClick={copy}>
          <span className={button.face} aria-live="polite">
            {copied ? done.copied : done.copy}
          </span>
        </button>

        <div className={styles.divider} aria-hidden />

        {/* eslint-disable-next-line @next/next/no-img-element -- QR en SVG generado en el navegador */}
        <img className={styles.qr} src={qr} alt={done.qrAlt(store.code)} width={256} height={256} />
        <a
          className={`${button.btn} ${button.outline} ${button.lg}`}
          href={ready?.src}
          download={`pling-invitacion-${store.code}.png`}
          aria-disabled={!ready}
        >
          <span className={button.face}>{done.download}</span>
        </a>

        <a className={styles.pill} href={`https://wa.me/?text=${encodeURIComponent(done.shareText(store.name, url))}`} target="_blank" rel="noopener">
          <IconWhatsapp className="size-5" />
          {done.share}
        </a>
      </section>

      <button type="button" className={styles.again} onClick={startOver}>
        {done.again}
      </button>
    </div>
  );
}
