export interface LocalSelfUIAlias {
  find: string;
  replacement: string;
}

export interface SelfUILocalSourceOptions {
  /** Explicitly enable or disable local-source aliasing. Defaults to auto-detection. */
  enabled?: boolean;
  /** Explicit path to a local SelfUI repository checkout. */
  root?: string;
  /** Directory from which to walk up when searching for a sibling SelfUI checkout. */
  startDir?: string;
  /** Environment map used when checking CI and SELFUI_LOCAL_* variables. */
  env?: Record<string, string | undefined>;
  /** Inject the dev-only SelfUIInspector virtual module unless one is already mounted. Defaults to true. */
  injectDevtools?: boolean;
}

export interface SelfUILocalSourceHtmlTag {
  tag: string;
  attrs: Record<string, string>;
  injectTo: "head" | "body" | "head-prepend" | "body-prepend";
}

export interface SelfUILocalSourceConfigResult {
  resolve: {
    alias: Array<LocalSelfUIAlias | { find: string | RegExp; replacement: string }>;
    dedupe: string[];
  };
  optimizeDeps: {
    exclude: string[];
  };
  server: {
    fs: {
      allow: string[];
    };
  };
}

export interface SelfUILocalSourcePlugin {
  name: "selfui:local-source";
  apply: "serve";
  config?: (userConfig?: {
    root?: string;
    resolve?: {
      alias?:
        | Array<{ find: string | RegExp; replacement: string }>
        | Record<string, string>;
      dedupe?: string[];
    };
    optimizeDeps?: {
      exclude?: string[];
    };
    server?: {
      fs?: {
        allow?: string[];
      };
    };
  }) => SelfUILocalSourceConfigResult;
  configResolved?: (config: { base?: string }) => void;
  configureServer?: (server: {
    config?: {
      logger?: {
        info?: (message: string) => void;
      };
    };
  }) => void;
  resolveId?: (id: string) => string | null;
  load?: (id: string) => string | null;
  transformIndexHtml?: () => SelfUILocalSourceHtmlTag[];
}

export function findLocalSelfUIRoot(
  startDir?: string,
  env?: Record<string, string | undefined>,
): string | null;

export function createLocalSelfUIAliases(
  selfuiRoot: string,
): LocalSelfUIAlias[];

export function selfuiLocalSource(
  options?: SelfUILocalSourceOptions,
): SelfUILocalSourcePlugin;
