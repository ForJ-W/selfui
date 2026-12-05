import { CatalogueExample } from "../previews/CatalogueExample";
import { catalogueExampleIds } from "../../docs/catalogue-examples";
import { ChatComponentPreview } from "../previews/chat";
import { docById } from "../../docs";
import { CatalogApplicationPreview } from "./CatalogApplicationPreview";
import { CatalogCorePreview } from "./CatalogCorePreview";
import { CatalogUtilityPreview } from "./CatalogUtilityPreview";

/** Gallery demos intentionally have their own content, separate from the detail playground. */
export function CatalogPreview({ id }: { id: string }) {
  const doc = docById.get(id);
  if (!doc) return null;
  if (catalogueExampleIds.has(id)) return <CatalogueExample key={id} id={id} />;
  if (doc.category === "chat") return <ChatComponentPreview id={id} />;
  if (doc.category === "core") return <CatalogCorePreview id={id} />;
  if (doc.category === "utils") return <CatalogUtilityPreview id={id} />;
  return <CatalogApplicationPreview id={id} />;
}
