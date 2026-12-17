import type { Metadata } from "next";
import { Suspense } from "react";
import { listaPage, routes } from "@/content/site";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ListaHeader } from "@/components/lista/ListaHeader";
import { Waitlist } from "@/components/lista/Waitlist";
import styles from "@/components/lista/Lista.module.css";

export const metadata: Metadata = {
  title: listaPage.meta.title,
  description: listaPage.meta.description,
  alternates: { canonical: routes.lista },
  openGraph: { title: listaPage.meta.title, description: listaPage.meta.description, url: routes.lista },
};

/**
 * Fuera del grupo (sitio) a propósito: sin el CTA Final, que mandaría a estas
 * tiendas a WhatsApp en vez de anotarse.
 */
export default function Page() {
  return (
    <>
      <Navbar />
      <main id="contenido">
        <div className={styles.page}>
          {/* El enlace de invitación se lee en el navegador; mientras, el h1 ya viene en el HTML */}
          <Suspense
            fallback={
              <>
                <ListaHeader />
                <div style={{ minHeight: "32rem" }} />
              </>
            }
          >
            <Waitlist />
          </Suspense>
        </div>
      </main>
      <Footer />
    </>
  );
}
