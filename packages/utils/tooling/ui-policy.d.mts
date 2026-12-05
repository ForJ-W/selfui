export type UIFinding = {
  file: string;
  line: number;
  rule: string;
  message: string;
};
export function auditUI(
  root: string,
  options?: {
    typescript?: unknown;
    /** Select source paths relative to the audited package, using forward slashes. */
    includeSource?: (file: string) => boolean;
  },
): UIFinding[];
export function auditApplicationReuse(
  root: string,
  options?: {
    typescript?: unknown;
    /** Application source root relative to the audited package. */
    sourceRoot?: string;
    /** Select source paths relative to the audited package, using forward slashes. */
    includeSource?: (file: string) => boolean;
  },
): UIFinding[];
export function auditCanonicalComposition(
  root: string,
  options?: {
    typescript?: unknown;
    /** Application source root relative to the audited package. */
    sourceRoot?: string;
    /** Select source paths relative to the audited package, using forward slashes. */
    includeSource?: (file: string) => boolean;
  },
): UIFinding[];
export function verifyUIInstallation(root: string): string[];
export function checkUI(root: string): void;
