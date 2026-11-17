type AppLoadingScreenVariant =
  "home" | "studio" | "docs" | "page" | "chat" | "form";

function LoadingBar({ className = "" }: { className?: string }) {
  return <span className={`ui-skeleton app-loading-bar ${className}`} />;
}

function LoadingBlock({ className = "" }: { className?: string }) {
  return <span className={`ui-skeleton app-loading-block ${className}`} />;
}

function PaletteRows({ count }: { count: number }) {
  return Array.from({ length: count }, (_, index) => (
    <div className="app-loading-palette-item" key={index}>
      <LoadingBlock className="app-loading-palette-icon" />
      <div className="app-loading-palette-copy">
        <LoadingBar className="app-loading-bar--long" />
        <LoadingBar className="app-loading-bar--medium" />
      </div>
    </div>
  ));
}

function HomeLoadingScreen() {
  return (
    <div className="app-loading-home">
      <header className="app-loading-home-header">
        <div className="app-loading-home-header-inner">
          <div className="app-loading-home-brand">
            <LoadingBlock className="app-loading-home-mark" />
            <LoadingBar className="app-loading-bar--home-brand" />
          </div>
          <div className="app-loading-home-nav">
            {[0, 1, 2].map((item) => (
              <LoadingBar className="app-loading-home-nav-item" key={item} />
            ))}
          </div>
          <LoadingBlock className="app-loading-home-header-action" />
        </div>
      </header>

      <main className="app-loading-home-main">
        <section className="app-loading-home-hero-shell">
          <div className="app-loading-home-hero">
            <div className="app-loading-home-copy">
              <div className="app-loading-home-eyebrow">
                <span className="app-loading-home-signal" />
                <LoadingBar className="app-loading-bar--home-kicker" />
                <LoadingBlock className="app-loading-home-version" />
              </div>
              <div className="app-loading-home-title">
                <LoadingBar className="app-loading-bar--home-title" />
                <LoadingBar className="app-loading-bar--home-title app-loading-bar--home-title-short" />
              </div>
              <div className="app-loading-home-paragraph">
                <LoadingBar className="app-loading-bar--home-copy" />
                <LoadingBar className="app-loading-bar--home-copy" />
                <LoadingBar className="app-loading-bar--home-copy-short" />
              </div>
              <div className="app-loading-home-actions">
                <LoadingBlock className="app-loading-home-primary-action" />
                <LoadingBlock className="app-loading-home-secondary-action" />
              </div>
              <div className="app-loading-home-facts">
                {[0, 1, 2].map((fact) => (
                  <div className="app-loading-home-fact" key={fact}>
                    <LoadingBlock className="app-loading-home-fact-icon" />
                    <LoadingBar className="app-loading-bar--home-fact" />
                  </div>
                ))}
              </div>
            </div>

            <div className="app-loading-home-specimen">
              <div className="app-loading-home-specimen-toolbar">
                <span className="app-loading-home-window-dots">
                  <i />
                  <i />
                  <i />
                </span>
                <LoadingBar className="app-loading-bar--home-filename" />
                <LoadingBlock className="app-loading-home-specimen-status" />
              </div>
              <div className="app-loading-home-specimen-preview">
                <div className="app-loading-home-specimen-heading">
                  <div>
                    <LoadingBar className="app-loading-bar--home-specimen-kicker" />
                    <LoadingBar className="app-loading-bar--home-specimen-title" />
                  </div>
                  <LoadingBlock className="app-loading-home-specimen-badge" />
                </div>
                <div className="app-loading-home-specimen-form">
                  {[0, 1].map((field) => (
                    <div
                      className="app-loading-home-specimen-field"
                      key={field}
                    >
                      <LoadingBar className="app-loading-bar--home-field-label" />
                      <LoadingBlock className="app-loading-home-specimen-input" />
                    </div>
                  ))}
                </div>
                <div className="app-loading-home-specimen-actions">
                  <LoadingBlock className="app-loading-home-specimen-action is-primary" />
                  <LoadingBlock className="app-loading-home-specimen-action" />
                </div>
                <div className="app-loading-home-specimen-progress">
                  <div>
                    <LoadingBar className="app-loading-bar--home-progress-label" />
                    <LoadingBar className="app-loading-bar--home-progress-value" />
                  </div>
                  <LoadingBlock className="app-loading-home-progress-track" />
                </div>
              </div>
              <div className="app-loading-home-specimen-code">
                <div>
                  <LoadingBar className="app-loading-bar--home-code-file" />
                  <LoadingBar className="app-loading-bar--home-code-type" />
                </div>
                <div className="app-loading-home-code-lines">
                  {[0, 1, 2, 3].map((line) => (
                    <LoadingBar
                      className="app-loading-bar--home-code-line"
                      key={line}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="app-loading-home-packages">
          <div className="app-loading-home-packages-inner">
            {[0, 1, 2, 3, 4].map((item) => (
              <div className="app-loading-home-package" key={item}>
                <LoadingBar className="app-loading-bar--home-package-name" />
                <LoadingBar className="app-loading-bar--home-package-label" />
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}

function StudioLoadingScreen() {
  return (
    <div className="app-loading-studio">
      <header className="app-loading-studio-header">
        <div className="app-loading-studio-header-inner">
          <div className="app-loading-studio-brand">
            <LoadingBlock className="app-loading-mark" />
            <div className="app-loading-brand-copy">
              <LoadingBar className="app-loading-bar--brand" />
              <LoadingBar className="app-loading-bar--tiny" />
            </div>
          </div>
          <div className="app-loading-nav">
            {[0, 1, 2, 3].map((item) => (
              <LoadingBar className="app-loading-nav-item" key={item} />
            ))}
          </div>
          <LoadingBlock className="app-loading-header-action" />
        </div>
      </header>

      <main className="app-loading-studio-main">
        <div className="app-loading-workspace">
          <aside className="app-loading-pane app-loading-library">
            <div className="app-loading-library-tabs">
              <LoadingBlock className="app-loading-tab" />
              <LoadingBlock className="app-loading-tab" />
            </div>
            <div className="app-loading-library-body">
              <LoadingBlock className="app-loading-search" />
              <div className="app-loading-palette-group">
                <LoadingBar className="app-loading-bar--group" />
                <PaletteRows count={4} />
              </div>
              <div className="app-loading-palette-group">
                <LoadingBar className="app-loading-bar--group" />
                <PaletteRows count={3} />
              </div>
            </div>
          </aside>

          <section className="app-loading-pane app-loading-canvas">
            <div className="app-loading-pane-heading">
              <div className="app-loading-heading-copy">
                <LoadingBar className="app-loading-bar--heading" />
                <LoadingBar className="app-loading-bar--caption" />
              </div>
              <div className="app-loading-heading-actions">
                <LoadingBlock className="app-loading-control" />
                <LoadingBlock className="app-loading-control app-loading-control--wide" />
              </div>
            </div>
            <div className="app-loading-canvas-stage">
              <div className="app-loading-artboard">
                <div className="app-loading-artboard-header">
                  <LoadingBlock className="app-loading-artboard-mark" />
                  <LoadingBar className="app-loading-bar--nav" />
                  <LoadingBar className="app-loading-bar--nav" />
                  <LoadingBar className="app-loading-bar--nav" />
                  <LoadingBlock className="app-loading-artboard-action" />
                </div>
                <div className="app-loading-artboard-body">
                  <div className="app-loading-artboard-hero">
                    <LoadingBar className="app-loading-bar--eyebrow" />
                    <LoadingBar className="app-loading-bar--hero" />
                    <LoadingBar className="app-loading-bar--hero-short" />
                    <LoadingBar className="app-loading-bar--hero-copy" />
                    <LoadingBlock className="app-loading-artboard-button" />
                  </div>
                  <div className="app-loading-artboard-grid">
                    {[0, 1, 2].map((card) => (
                      <div className="app-loading-artboard-card" key={card}>
                        <LoadingBlock className="app-loading-artboard-card-icon" />
                        <LoadingBar className="app-loading-bar--card-title" />
                        <LoadingBar className="app-loading-bar--card-copy" />
                        <LoadingBar className="app-loading-bar--card-copy-short" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <aside className="app-loading-pane app-loading-inspector">
            <div className="app-loading-pane-heading">
              <div className="app-loading-heading-copy">
                <LoadingBar className="app-loading-bar--heading" />
                <LoadingBar className="app-loading-bar--caption" />
              </div>
              <LoadingBlock className="app-loading-small-square" />
            </div>
            <div className="app-loading-inspector-body">
              {[0, 1].map((group) => (
                <div className="app-loading-field-group" key={group}>
                  <LoadingBar className="app-loading-bar--field-label" />
                  <LoadingBlock className="app-loading-input" />
                  <LoadingBlock className="app-loading-input" />
                </div>
              ))}
              <div className="app-loading-field-group">
                <LoadingBar className="app-loading-bar--field-label" />
                <div className="app-loading-swatch-row">
                  <LoadingBlock className="app-loading-swatch" />
                  <LoadingBlock className="app-loading-swatch" />
                  <LoadingBlock className="app-loading-swatch" />
                </div>
              </div>
              <div className="app-loading-inspector-actions">
                <LoadingBlock className="app-loading-inspector-button" />
                <LoadingBlock className="app-loading-inspector-button" />
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

function PageLoadingScreen() {
  return (
    <div className="app-loading-page">
      <header className="app-loading-page-header">
        <div className="app-loading-page-heading">
          <LoadingBar className="app-loading-bar--eyebrow" />
          <LoadingBar className="app-loading-bar--page-title" />
          <LoadingBar className="app-loading-bar--page-lead" />
        </div>
        <LoadingBlock className="app-loading-page-action" />
      </header>
      <LoadingBlock className="app-loading-page-hero" />
      <div className="app-loading-page-grid">
        {[0, 1, 2].map((card) => (
          <div className="app-loading-page-card" key={card}>
            <LoadingBlock className="app-loading-page-card-icon" />
            <LoadingBar className="app-loading-bar--card-title" />
            <LoadingBar className="app-loading-bar--card-copy" />
            <LoadingBar className="app-loading-bar--card-copy-short" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ChatLoadingScreen() {
  return (
    <div className="app-loading-chat">
      <header className="app-loading-chat-header">
        <LoadingBlock className="app-loading-chat-leading" />
        <div className="app-loading-chat-heading">
          <LoadingBar className="app-loading-bar--chat-title" />
          <LoadingBar className="app-loading-bar--chat-subtitle" />
        </div>
        <div className="app-loading-chat-actions">
          <LoadingBlock className="app-loading-chat-action" />
          <LoadingBlock className="app-loading-chat-action" />
        </div>
      </header>
      <main className="app-loading-chat-main">
        <div className="app-loading-chat-thread">
          <div className="app-loading-chat-request">
            <LoadingBar className="app-loading-bar--request" />
            <LoadingBar className="app-loading-bar--request-short" />
          </div>
          <div className="app-loading-chat-reply">
            <LoadingBlock className="app-loading-chat-avatar" />
            <div className="app-loading-chat-reply-copy">
              <LoadingBar className="app-loading-bar--reply" />
              <LoadingBar className="app-loading-bar--reply-wide" />
              <LoadingBar className="app-loading-bar--reply-medium" />
              <LoadingBlock className="app-loading-chat-activity" />
              <LoadingBar className="app-loading-bar--reply" />
              <LoadingBar className="app-loading-bar--reply-short" />
            </div>
          </div>
        </div>
        <div className="app-loading-chat-composer">
          <LoadingBar className="app-loading-bar--composer" />
          <LoadingBar className="app-loading-bar--composer-short" />
          <div className="app-loading-composer-tools">
            <LoadingBlock className="app-loading-composer-tool" />
            <div className="app-loading-composer-options">
              <LoadingBar className="app-loading-bar--model" />
              <LoadingBlock className="app-loading-send" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

function DocsLoadingScreen() {
  return (
    <div className="app-loading-docs">
      <aside className="app-loading-docs-sidebar">
        <div className="app-loading-docs-brand">
          <LoadingBlock className="app-loading-docs-mark" />
          <div className="app-loading-docs-brand-copy">
            <LoadingBar className="app-loading-docs-brand-name" />
            <LoadingBar className="app-loading-docs-brand-meta" />
          </div>
        </div>
        <div className="app-loading-docs-primary" aria-hidden="true">
          {[0, 1, 2].map((item) => (
            <div className="app-loading-docs-nav-row" key={item}>
              <LoadingBlock className="app-loading-docs-nav-icon" />
              <LoadingBar className="app-loading-docs-nav-label" />
              {item > 0 && (
                <LoadingBlock className="app-loading-docs-nav-count" />
              )}
            </div>
          ))}
        </div>
        <div className="app-loading-docs-tree">
          <div className="app-loading-docs-tree-heading">
            <LoadingBar className="app-loading-docs-tree-title" />
            <LoadingBlock className="app-loading-docs-tree-count" />
          </div>
          {[0, 1, 2, 3, 4, 5].map((item) => (
            <div
              className={`app-loading-docs-tree-row${
                item === 2 ? " is-open" : ""
              }${item > 2 ? " is-nested" : ""}`}
              key={item}
            >
              <LoadingBlock className="app-loading-docs-tree-icon" />
              <div className="app-loading-docs-tree-copy">
                <LoadingBar className="app-loading-docs-tree-label" />
                <LoadingBar className="app-loading-docs-tree-meta" />
              </div>
              <LoadingBlock className="app-loading-docs-tree-chevron" />
            </div>
          ))}
        </div>
      </aside>
      <main className="app-loading-docs-main">
        <div className="app-loading-docs-content">
          <div className="app-loading-docs-breadcrumb">
            <LoadingBlock className="app-loading-docs-back" />
            <LoadingBar className="app-loading-docs-crumb" />
            <span className="app-loading-docs-crumb-separator" />
            <LoadingBar className="app-loading-docs-crumb app-loading-docs-crumb--current" />
          </div>
          <div className="app-loading-docs-summary">
            <div className="app-loading-docs-summary-copy">
              <LoadingBar className="app-loading-docs-title" />
              <LoadingBar className="app-loading-docs-description" />
            </div>
            <div className="app-loading-docs-actions">
              <LoadingBlock className="app-loading-docs-search" />
              <LoadingBar className="app-loading-docs-result-count" />
            </div>
          </div>
          <div className="app-loading-docs-grid">
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((item) => (
              <article className="app-loading-docs-card" key={item}>
                <div className="app-loading-docs-card-heading">
                  <LoadingBar className="app-loading-docs-card-title" />
                  <LoadingBlock className="app-loading-docs-card-meta" />
                </div>
                <LoadingBlock className="app-loading-docs-card-preview" />
                <LoadingBar className="app-loading-docs-card-copy" />
                <LoadingBar className="app-loading-docs-card-copy app-loading-docs-card-copy--short" />
                <div className="app-loading-docs-card-footer">
                  <LoadingBar className="app-loading-docs-card-category" />
                  <LoadingBar className="app-loading-docs-card-open" />
                </div>
              </article>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

function FormLoadingScreen() {
  return (
    <div className="app-loading-form">
      <div className="app-loading-form-card">
        <LoadingBlock className="app-loading-form-mark" />
        <LoadingBar className="app-loading-bar--form-title" />
        <LoadingBar className="app-loading-bar--form-copy" />
        {[0, 1, 2].map((field) => (
          <div className="app-loading-form-field" key={field}>
            <LoadingBar className="app-loading-bar--field-label" />
            <LoadingBlock className="app-loading-form-input" />
          </div>
        ))}
        <LoadingBlock className="app-loading-form-submit" />
      </div>
    </div>
  );
}

export default function AppLoadingScreen({
  variant,
  label = "正在加载",
}: {
  variant: AppLoadingScreenVariant;
  label?: string;
}) {
  return (
    <div
      className={`app-loading-screen app-loading-screen--${variant}`}
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label={label}
    >
      <div className="app-loading-visual" aria-hidden="true">
        {variant === "home" ? (
          <HomeLoadingScreen />
        ) : variant === "studio" ? (
          <StudioLoadingScreen />
        ) : variant === "docs" ? (
          <DocsLoadingScreen />
        ) : variant === "page" ? (
          <PageLoadingScreen />
        ) : variant === "chat" ? (
          <ChatLoadingScreen />
        ) : (
          <FormLoadingScreen />
        )}
      </div>
    </div>
  );
}
