"use client";

import { useEffect, useState } from "react";
import { listaPage, routes } from "@/content/site";
import { addReferral, inviteUrl, startOver, type Store } from "@/lib/waitlist";
import { drawTicket } from "@/lib/ticket";
import { IconCheck, IconLink, IconMail, IconStore, IconWhatsapp } from "@/components/icons";
import button from "@/components/ui/Button.module.css";
import styles from "./Lista.module.css";

const { done, email, reward } = listaPage;

/** Lo que ve la tienda ya anotada: su premio, su código/QR y sus invitadas. */
export function Dashboard({ store, notified }: { store: Store; notified: string }) {
  const [card, setCard] = useState<{ code: string; src: string; url: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const weeks = Math.min(store.referrals.length * reward.weeksPerReferral, reward.maxExtraWeeks);
  const friend = store.referrals.at(-1) ?? email.exampleFriend;
  const shown = store.referrals.length ? weeks : 1;
  const maxed = store.referrals.length * reward.weeksPerReferral > reward.maxExtraWeeks;

  useEffect(() => {
    let alive = true;
    const url = inviteUrl(window.location.origin, routes.lista, store);
    drawTicket({ store: store.name, code: store.code, url }).then((src) => {
      if (alive) setCard({ code: store.code, src, url });
    });
    return () => {
      alive = false;
    };
    // La tarjeta solo cambia si cambia la tienda, no al sumar referidos
  }, [store.code, store.name]); // eslint-disable-line react-hooks/exhaustive-deps

  const ready = card?.code === store.code ? card : null;

  const copy = async () => {
    if (!ready) return;
    try {
      await navigator.clipboard.writeText(ready.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(done.copy, ready.url);
    }
  };

  const simulate = () => addReferral(store.code, done.simulatedStores[store.referrals.length % done.simulatedStores.length]);

  return (
    <div className={styles.dashboard}>
      <header className={styles.doneHead}>
        <span className={styles.check} aria-hidden>
          <IconCheck className="size-6" />
        </span>
        <h2 className={styles.doneTitle} tabIndex={-1} data-done-title>
          {done.title(store.name)}
        </h2>
        {notified ? <p className={styles.notified}>{done.notified(notified)}</p> : null}
      </header>

      <div className={styles.columns}>
        <div className={styles.column}>
          <section className={styles.card} aria-labelledby="lista-premio">
            <h3 id="lista-premio" className={styles.cardTitle}>
              {done.rewardTitle}
            </h3>
            <p className={styles.reward} aria-live="polite">
              {done.rewardMonth}
              {weeks ? <span> {done.rewardWeeks(weeks)}</span> : null}
            </p>
            <div className={styles.meter} aria-hidden>
              {Array.from({ length: reward.maxExtraWeeks }, (_, i) => (
                <span key={i} data-on={i < weeks ? "" : undefined} />
              ))}
            </div>
            <p className={styles.hint}>{maxed ? done.maxed : done.progress(weeks, reward.maxExtraWeeks)}</p>
          </section>

          <section className={styles.card} aria-labelledby="lista-invitadas">
            <h3 id="lista-invitadas" className={styles.cardTitle}>
              {done.referralsTitle}
            </h3>
            {store.referrals.length ? (
              <ul className={styles.referrals}>
                {store.referrals.map((r, i) => (
                  <li key={`${r}-${i}`}>
                    <IconStore className="size-4" />
                    {r}
                    <span>{i < reward.maxExtraWeeks ? done.perReferral : "—"}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.hint}>{done.referralsEmpty}</p>
            )}
            <button type="button" className={styles.demo} onClick={simulate}>
              {done.simulate}
            </button>
          </section>

          <section className={styles.mail} aria-labelledby="lista-correo">
            <h3 id="lista-correo" className={styles.mailHead}>
              <IconMail className="size-4" />
              {email.previewTitle}
            </h3>
            <dl>
              <dt>{email.fromLabel}</dt>
              <dd>{email.from}</dd>
              <dt>{email.toLabel}</dt>
              <dd>{store.email}</dd>
            </dl>
            <p className={styles.mailSubject}>{maxed ? email.subjectMax : email.subject}</p>
            <p>{email.body(store.name, friend, done.total(shown))}</p>
          </section>
        </div>

        <section className={`${styles.card} ${styles.share}`} aria-labelledby="lista-tarjeta">
          <h3 id="lista-tarjeta" className={styles.cardTitle}>
            {done.cardTitle}
          </h3>
          {ready ? (
            // eslint-disable-next-line @next/next/no-img-element -- PNG generado en el navegador
            <img className={styles.ticket} src={ready.src} alt={done.cardAlt(store.code)} width={1080} height={1350} />
          ) : (
            <div className={styles.ticket} aria-hidden />
          )}
          <p className={styles.codeLine}>
            {done.codeTitle}: <strong>{store.code}</strong>
          </p>
          {ready ? (
            <a className={`${button.btn} ${button.primary} ${button.lg} ${styles.submit}`} href={ready.src} download={`pling-invitacion-${store.code}.png`}>
              <span className={button.face}>{done.download}</span>
            </a>
          ) : null}
          <div className={styles.shareRow}>
            <a className={styles.pill} href={ready ? `https://wa.me/?text=${encodeURIComponent(done.shareText(store.name, ready.url))}` : undefined} target="_blank" rel="noopener">
              <IconWhatsapp className="size-4" />
              {done.share}
            </a>
            <button type="button" className={styles.pill} onClick={copy}>
              <IconLink className="size-4" />
              <span aria-live="polite">{copied ? done.copied : done.copy}</span>
            </button>
          </div>
        </section>
      </div>

      <button type="button" className={styles.again} onClick={startOver}>
        {done.again}
      </button>
    </div>
  );
}
