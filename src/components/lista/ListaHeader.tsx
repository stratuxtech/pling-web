"use client";

import { useRef } from "react";
import { listaPage } from "@/content/site";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Title } from "@/components/ui/Title";
import { Rich } from "@/components/ui/Rich";
import { EmojiField, type FloatingEmoji } from "@/components/ornaments/EmojiField";
import { usePointerVars } from "@/components/motion/usePointerVars";
import styles from "./Lista.module.css";

/* Solo en la periferia: nada flota sobre el texto */
const emojis: FloatingEmoji[] = [
  { e: "🎁", x: "8%", y: "34%", depth: "mid" },
  { e: "🛍️", x: "86%", y: "22%", depth: "mid" },
  { e: "🎉", x: "94%", y: "72%", depth: "far" },
  { e: "🏷️", x: "2%", y: "78%", depth: "far" },
];

/** Antes de anotarse habla del premio; ya anotada, de compartir el código (`anotada`). */
export function ListaHeader({ anotada = false }: { anotada?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  usePointerVars(ref);
  const { done } = listaPage;

  return (
    <div ref={ref} className={styles.hero}>
      <Breadcrumbs items={listaPage.breadcrumbs} />
      <header className={styles.header}>
        <Title as="h1" parts={anotada ? done.title : listaPage.title} className={styles.title} />
        <p className={styles.intro}>
          <Rich text={anotada ? done.intro : listaPage.intro} />
        </p>
        {anotada ? (
          <>
            <p className={styles.bonus}>
              <Rich text={done.bonus} />
            </p>
            <p className={styles.intro}>{done.notify}</p>
          </>
        ) : null}
      </header>
      <EmojiField items={emojis} className={styles.emojis} />
    </div>
  );
}
