import { FileText, Search } from "lucide-react";

export type ChatExplorationStep =
  { kind: "search"; query: string } | { kind: "read"; path: string };

/** Display-only exploration history. Selecting a filename just forwards its path. */
export function ChatExploration({
  steps,
  onOpenFile,
}: {
  steps: readonly ChatExplorationStep[];
  onOpenFile?: (path: string) => void;
}) {
  return (
    <ul className="sf-chat-exploration" aria-label="探索步骤">
      {steps.map((step, index) => (
        <li key={index}>
          {step.kind === "search" ? (
            <>
              <Search aria-hidden="true" />
              <span>
                Searched for <code>{step.query}</code>
              </span>
            </>
          ) : (
            <>
              <FileText aria-hidden="true" />
              <span>
                Read{" "}
                {onOpenFile ? (
                  <button
                    type="button"
                    title={step.path}
                    onClick={() => onOpenFile(step.path)}
                  >
                    {step.path.split(/[\\/]/u).at(-1) || step.path}
                  </button>
                ) : (
                  <code>{step.path}</code>
                )}
              </span>
            </>
          )}
        </li>
      ))}
    </ul>
  );
}

export type ChatToolDetail = {
  label: string;
  value: string;
  format?: "text" | "code";
};

/** Named tool fields rendered as one card, without execution or HTML interpretation. */
export function ChatToolDetails({
  sections,
  metadata = [],
}: {
  sections: readonly ChatToolDetail[];
  metadata?: readonly { label: string; value: string }[];
}) {
  return (
    <section className="sf-chat-tool-details" aria-label="工具调用详情">
      <dl className="sf-chat-tool-detail-fields">
        {sections.map(({ label, value, format }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>
              {format === "code" ? (
                <pre>
                  <code>{value}</code>
                </pre>
              ) : (
                value
              )}
            </dd>
          </div>
        ))}
      </dl>
      {metadata.length > 0 && (
        <dl className="sf-chat-tool-detail-meta">
          {metadata.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <code>{value}</code>
              </dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  );
}
