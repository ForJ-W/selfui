import { accountDocs } from "./account";
import { chatDocs } from "./chat";
import { applicationDocs } from "./application";
import { authDocs } from "./auth";
import { coreHostControlDocs } from "./core-host-controls";
import { coreActionDocs } from "./core-actions";
import { coreControlDocs } from "./core-controls";
import { coreDataDocs } from "./core-data";
import { coreNavigationDocs } from "./core-navigation";
import { coreOverlayDocs } from "./core-overlays";
import {
  docCategories,
  docCollections,
  type ComponentDoc,
  type DocCategory,
  type DocCollection,
} from "./types";
import { utilsDocs } from "./utils";

export { docCategories, docCollections } from "./types";
export type {
  ApiRow,
  ComponentDoc,
  DocCategory,
  DocCollection,
  DocKind,
} from "./types";

export const componentDocs: ComponentDoc[] = [
  ...coreActionDocs,
  ...coreHostControlDocs,
  ...coreControlDocs,
  ...coreNavigationDocs,
  ...coreOverlayDocs,
  ...coreDataDocs,
  ...applicationDocs,
  ...chatDocs,
  ...authDocs,
  ...accountDocs,
  ...utilsDocs,
];

export const docById = new Map(componentDocs.map((doc) => [doc.id, doc]));

export function docsForCategory(category: DocCategory) {
  return componentDocs.filter((doc) => doc.category === category);
}

export function categoryById(category: DocCategory, collection?: DocCollection) {
  const item = docCategories.find((entry) => entry.id === category)!;
  return collection === "tools" && item.toolCopy
    ? { ...item, ...item.toolCopy }
    : item;
}

export function collectionById(collection: DocCollection) {
  return docCollections.find((item) => item.id === collection)!;
}

/** One canonical public location for each capability, regardless of package. */
export function collectionForDoc(doc: Pick<ComponentDoc, "kind">): DocCollection {
  return doc.kind === "component" ? "components" : "tools";
}
export function docsForCollection(collection: DocCollection) {
  return componentDocs.filter((doc) => collectionForDoc(doc) === collection);
}
