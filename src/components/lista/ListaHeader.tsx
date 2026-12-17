"use client";

import { useRef } from "react";
import { listaPage } from "@/content/site";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { Subline, Title } from "@/components/ui/Title";
import { Rich } from "@/components/ui/Rich";
import { EmojiField, type FloatingEmoji } from "@/components/ornaments/EmojiField";
import { usePointerVars } from "@/components/motion/usePointerVars";
import { IconStore } from "@/components/icons";
import styles from "./Lista.module.css";

/* Solo en la periferia: nada flota sobre el texto */
const emojis: FloatingEmoji[] = [
  { e: "🎁", x: "8%", y: "34%", depth: "mid" },
  { e: "🛍️", x: "86%", y: "22%", depth: "mid" },
  { e: "🎉", x: "94%", y: "72%", depth: "far" },
  { e: "🏷️", x: "2%", y: "78%", depth: "far" },
];

export function ListaHeader() {
  const ref = useRef<HTMLDivElement>(null);
  usePointerVars(ref);

  return (
    <div ref={ref} className={styles.hero}>
      <Breadcrumbs items={listaPage.breadcrumbs} />
      <header className={styles.header}>
        <Subline as="h1" icon={<IconStore />}>
          {listaPage.subline}
        </Subline>
        <Title as="p" parts={listaPage.title} className={styles.title} />
        <p className={styles.intro}>
          <Rich text={listaPage.intro} />
        </p>
      </header>
      <EmojiField items={emojis} className={styles.emojis} />
    </div>
  );
}
