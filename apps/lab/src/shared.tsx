import { useSearchParams } from "react-router-dom";
import { ErrorNotice, LoadingRows } from "@selfui/core";
import type { ReactNode } from "react";
export function useParamsState() {
  const [params, setParams] = useSearchParams();
  return {
    params,
    setValues: (values: Record<string, string>, replace = true) =>
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          Object.entries(values).forEach(([name, value]) => {
            if (value) next.set(name, value);
            else next.delete(name);
          });
          return next;
        },
        { replace },
      ),
    setParam: (name: string, value: string, replace = true) =>
      setParams(
        (previous) => {
          const next = new URLSearchParams(previous);
          if (value) next.set(name, value);
          else next.delete(name);
          return next;
        },
        { replace },
      ),
  };
}
export function QueryBoundary({
  pending,
  error,
  retry,
  children,
}: {
  pending: boolean;
  error: Error | null;
  retry: () => void;
  children: ReactNode;
}) {
  if (pending) return <LoadingRows />;
  if (error) return <ErrorNotice message={error.message} onRetry={retry} />;
  return <>{children}</>;
}
