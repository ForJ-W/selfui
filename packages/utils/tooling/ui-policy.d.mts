export type UIFinding = {
  file: string;
  line: number;
  rule: string;
  message: string;
};
export function auditUI(
  root: string,
  options?: { typescript?: unknown },
): UIFinding[];
export function verifyUIInstallation(root: string): string[];
export function checkUI(root: string): void;
