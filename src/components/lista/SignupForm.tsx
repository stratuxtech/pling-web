"use client";

import { useEffect, useRef, useState } from "react";
import { listaPage } from "@/content/site";
import { CODE_PATTERN, register, type Signup } from "@/lib/waitlist";
import { IconArrowRight, IconChevronLeft, IconSpark } from "@/components/icons";
import button from "@/components/ui/Button.module.css";
import styles from "./Lista.module.css";

const { form } = listaPage;

/**
 * Onboarding en 3 pasos. Solo se monta el paso actual, así la validación nativa
 * del navegador revisa únicamente lo que se ve; las respuestas viven en estado.
 */
export function SignupForm({ invite, onDone }: { invite: { code: string; name: string }; onDone: (signup: Signup) => void }) {
  const [step, setStep] = useState(0);
  const [error, setError] = useState("");
  const [data, setData] = useState<Signup>({
    name: "",
    tiktok: "",
    sells: "",
    lives: "",
    sales: "",
    city: "",
    email: "",
    phone: "",
    invitedBy: invite.code,
  });
  const stepRef = useRef<HTMLFieldSetElement>(null);
  const moved = useRef(false);
  const last = step === form.steps.length - 1;

  // Al cambiar de paso, el foco va al primer campo (no al cargar la página)
  useEffect(() => {
    if (moved.current) stepRef.current?.querySelector("input")?.focus({ preventScroll: true });
  }, [step]);

  const go = (to: number) => {
    moved.current = true;
    setError("");
    setStep(to);
  };

  const set = (key: keyof Signup, value: string) => setData((d) => ({ ...d, [key]: value }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!last) return go(step + 1);
    if (!register(data)) return setError(form.duplicate);
    onDone(data);
  };

  const text = (key: "name" | "tiktok" | "city" | "email" | "phone", field: { label: string; placeholder: string; hint?: string }, extra: React.InputHTMLAttributes<HTMLInputElement>) => (
    <label className={styles.field}>
      <span className={styles.label}>{field.label}</span>
      <input className={styles.input} name={key} value={data[key]} placeholder={field.placeholder} onChange={(e) => set(key, e.target.value)} {...extra} />
      {field.hint ? <span className={styles.hint}>{field.hint}</span> : null}
    </label>
  );

  const choice = (key: "sells" | "lives" | "sales", field: { label: string; options: readonly string[] }) => (
    <fieldset className={styles.field}>
      <legend className={styles.label}>{field.label}</legend>
      <div className={styles.chips}>
        {field.options.map((o) => (
          <label key={o} className={styles.chip}>
            <input type="radio" name={key} value={o} required checked={data[key] === o} onChange={() => set(key, o)} />
            <span>{o}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );

  return (
    <form className={styles.card} onSubmit={submit}>
      {invite.code ? (
        <p className={styles.invite}>
          <IconSpark className="size-4" />
          {invite.name ? form.invitedBy(invite.name) : form.invitedByCode(invite.code)}
        </p>
      ) : null}

      <div className={styles.progress}>
        <p className={styles.stepLabel} aria-live="polite">
          {form.stepLabel(step + 1, form.steps.length)} · <strong>{form.steps[step]}</strong>
        </p>
        <div className={styles.meter} aria-hidden>
          {form.steps.map((s, i) => (
            <span key={s} data-on={i <= step ? "" : undefined} />
          ))}
        </div>
      </div>

      <fieldset key={step} ref={stepRef} className={styles.step}>
        <legend className="sr-only">{form.steps[step]}</legend>
        {step === 0 ? (
          <>
            {text("name", form.store, { required: true, maxLength: 40, pattern: ".*\\S.*", autoComplete: "organization" })}
            {text("tiktok", form.tiktok, { maxLength: 30 })}
            {choice("sells", form.sells)}
          </>
        ) : step === 1 ? (
          <>
            {choice("lives", form.lives)}
            {choice("sales", form.sales)}
            {text("city", form.city, { maxLength: 40, autoComplete: "address-level2" })}
          </>
        ) : (
          <>
            {text("email", form.email, { required: true, type: "email", autoComplete: "email" })}
            {text("phone", form.phone, { required: true, type: "tel", inputMode: "tel", pattern: "[0-9+ ]{7,16}", autoComplete: "tel" })}
            <label className={styles.field}>
              <span className={styles.label}>{form.code.label}</span>
              <input
                className={`${styles.input} ${styles.codeInput}`}
                name="invitedBy"
                value={data.invitedBy}
                placeholder={form.code.placeholder}
                pattern={CODE_PATTERN}
                maxLength={6}
                autoCapitalize="characters"
                autoComplete="off"
                onChange={(e) => set("invitedBy", e.target.value.toUpperCase().trim())}
              />
              <span className={styles.hint}>{form.code.hint}</span>
            </label>
          </>
        )}
      </fieldset>

      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}

      <div className={styles.formActions}>
        {step > 0 ? (
          <button type="button" className={styles.back} onClick={() => go(step - 1)}>
            <IconChevronLeft className="size-4" />
            {form.back}
          </button>
        ) : null}
        <button type="submit" className={`${button.btn} ${button.primary} ${button.lg} ${styles.submit}`}>
          <span className={button.face}>
            {last ? form.submit : form.next}
            <IconArrowRight className="size-5" />
          </span>
        </button>
      </div>
    </form>
  );
}
