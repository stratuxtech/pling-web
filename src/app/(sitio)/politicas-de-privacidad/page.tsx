import { privacidadPage } from "@/content/legal";
import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";

export const metadata = legalMetadata(privacidadPage);

export default function Page() {
  return <LegalPage doc={privacidadPage} />;
}
