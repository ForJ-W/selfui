import { render } from "@testing-library/react";
import { expect, it } from "vitest";
import { catalogueExamples } from "../../docs/catalogue-examples";
import { CatalogueExample } from "./CatalogueExample";

it.each(catalogueExamples.map(({ id }) => [id] as const))(
  "renders the public Web catalogue example %s",
  (id) => {
    const view = render(<CatalogueExample id={id} />);
    expect(view.container).not.toBeEmptyDOMElement();
  },
);
