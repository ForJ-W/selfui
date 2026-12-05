import { CatalogueExample } from "./CatalogueExample";
import { catalogueExampleIds } from "../../docs/catalogue-examples";
import { ChatComponentPreview } from "./chat";
import { EmptyState } from "@selfui/core";
import { docById } from "../../docs";
import { AccountPreview, UtilsPreview } from "./account-utils";
import { ApplicationPreview } from "./application";
import { AuthPreview } from "./auth";
import { CorePreviewA } from "./core-a";
import { CorePreviewB } from "./core-b";
import type { PreviewValues } from "./playground";

export {
  initialPreviewValues,
  PreviewControls,
  previewControls,
  usePreviewPlayground,
} from "./playground";
export type { PreviewValue, PreviewValues } from "./playground";

export function LivePreview({
  id,
  values = {},
}: {
  id: string;
  values?: PreviewValues;
}) {
  const doc = docById.get(id);
  if (!doc) return null;
  if (catalogueExampleIds.has(id)) return <CatalogueExample key={id} id={id} />;

  if (doc.category === "chat") return <ChatComponentPreview id={id} values={values} />;
  if (doc.category === "core") {
    return (
      <>
        <CorePreviewA id={id} values={values} />
        <CorePreviewB id={id} values={values} />
      </>
    );
  }
  if (doc.category === "application")
    return <ApplicationPreview id={id} values={values} />;
  if (doc.category === "auth") return <AuthPreview id={id} values={values} />;
  if (doc.category === "account")
    return <AccountPreview id={id} values={values} />;
  if (doc.category === "utils") return <UtilsPreview id={id} values={values} />;
  return (
    <EmptyState
      title="预览尚未提供"
      description="这个文档入口缺少实时预览实现。"
    />
  );
}
