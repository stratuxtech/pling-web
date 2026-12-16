import { terminosPage } from "@/content/legal";
import { LegalPage, legalMetadata } from "@/components/legal/LegalPage";

export const metadata = legalMetadata(terminosPage);

export default function Page() {
  return <LegalPage doc={terminosPage} />;
}
