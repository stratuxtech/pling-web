import type { Metadata } from "next";
import Link from "next/link";
import { routes } from "@/content/site";
import type { Block, Inline, LegalDoc } from "@/content/legal";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import styles from "./LegalPage.module.css";

export function legalMetadata(doc: LegalDoc): Metadata {
  return {
    title: doc.title,
    description: doc.description,
    alternates: { canonical: doc.route },
    openGraph: { title: doc.title, description: doc.description, url: doc.route },
  };
}

function Text({ parts }: { parts: Inline[] }) {
  return (
    <>
      {parts.map((p, i) => {
        if (typeof p === "string") return p;
        if ("b" in p)
          return (
            <strong key={i}>
              <Text parts={p.b} />
            </strong>
          );
        const internal = p.a.startsWith("/");
        return internal ? (
          <Link key={i} href={p.a}>
            <Text parts={p.c} />
          </Link>
        ) : (
          <a key={i} href={p.a} target="_blank" rel="noopener">
            <Text parts={p.c} />
          </a>
        );
      })}
    </>
  );
}

function BlockView({ block }: { block: Block }) {
  switch (block.t) {
    case "h2":
      return (
        <h2>
          <Text parts={block.c} />
        </h2>
      );
    case "h3":
      return (
        <h3>
          <Text parts={block.c} />
        </h3>
      );
    case "p":
      return (
        <p>
          <Text parts={block.c} />
        </p>
      );
    case "ul":
    case "ol": {
      const List = block.t;
      return (
        <List>
          {block.items.map((it, i) => (
            <li key={i}>
              <Text parts={it} />
            </li>
          ))}
        </List>
      );
    }
    case "table":
      return (
        <div className={styles.tableWrap}>
          <table>
            <thead>
              <tr>
                {block.head.map((h, i) => (
                  <th key={i} scope="col">
                    <Text parts={h} />
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((r, i) => (
                <tr key={i}>
                  {r.map((c, j) => (
                    <td key={j}>
                      <Text parts={c} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

/** Página legal: texto 1:1 de la web oficial (`content/legal.ts`). */
export function LegalPage({ doc }: { doc: LegalDoc }) {
  return (
    <div className={styles.page}>
      <Breadcrumbs
        items={[
          { label: "Inicio", href: routes.home },
          { label: doc.title, href: doc.route },
        ]}
      />
      <header className={styles.header}>
        <h1 className={styles.title}>{doc.title}</h1>
      </header>
      <article className={styles.prose}>
        {doc.blocks.map((b, i) => (
          <BlockView key={i} block={b} />
        ))}
      </article>
    </div>
  );
}
