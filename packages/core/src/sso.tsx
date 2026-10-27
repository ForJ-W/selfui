import { useEffect, useRef, useState, type ReactNode } from "react";
import { AuthProgress } from "./auth";

const key = (app: string, part: string) => `selfing:${app}:sso:${part}`;
// A deliberate local login applies to this document, not every future visit.
const visit = `${Date.now()}:${Math.random()}`;
const retryDelay = 10_000;
const errorParams = ["oauth_error", "auth_error", "error"];
const hasCallbackError = () =>
  errorParams.some((name) => new URLSearchParams(location.search).has(name));

export function suppressAutoSSO(app: string) {
  try {
    localStorage.removeItem(key(app, "paused"));
    sessionStorage.setItem(key(app, "paused"), visit);
  } catch {
    /* Storage may be unavailable. */
  }
}
function remainingDelay(app: string) {
  const attempted = Number(sessionStorage.getItem(key(app, "attempt")));
  return Number.isFinite(attempted)
    ? Math.max(0, Math.min(retryDelay, attempted + retryDelay - Date.now()))
    : 0;
}
function recordAttempt(app: string) {
  sessionStorage.setItem(key(app, "attempt"), String(Date.now()));
  sessionStorage.setItem(key(app, "route"), window.location.hash);
}
export function manualSSO(app: string) {
  try {
    localStorage.removeItem(key(app, "paused"));
    sessionStorage.removeItem(key(app, "paused"));
    recordAttempt(app);
  } catch {
    /* Manual login does not depend on storage. */
  }
}
export function canContinueSSO(app: string) {
  try {
    // Migrate the old permanent pause without carrying it into future visits.
    localStorage.removeItem(key(app, "paused"));
    return (
      sessionStorage.getItem(key(app, "paused")) !== visit &&
      new URLSearchParams(location.search).get("login") !== "local"
    );
  } catch {
    return false;
  }
}
export function beginAutoSSO(app: string) {
  try {
    if (!canContinueSSO(app) || hasCallbackError() || remainingDelay(app) > 0)
      return false;
    recordAttempt(app);
    return true;
  } catch {
    return false;
  }
}
export function completeSSO(app: string) {
  try {
    const url = new URL(location.href);
    if (
      url.searchParams.get("oauth") !== "success" &&
      url.searchParams.get("oauth_bound") !== "1"
    )
      return;
    const route = sessionStorage.getItem(key(app, "route"));
    url.searchParams.delete("oauth");
    url.searchParams.delete("oauth_bound");
    for (const name of errorParams) url.searchParams.delete(name);
    if (route?.startsWith("#/")) url.hash = route;
    history.replaceState(history.state, "", url);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    // HashRouter listens to popstate, including programmatic route restoration.
    window.dispatchEvent(
      new PopStateEvent("popstate", { state: history.state }),
    );
    sessionStorage.removeItem(key(app, "attempt"));
    sessionStorage.removeItem(key(app, "route"));
    sessionStorage.removeItem(key(app, "paused"));
  } catch {
    /* Keep the current safe route when storage is unavailable. */
  }
}

type SignInState = { pending: boolean; cancel: () => void; message: string };
function canStartAutomatically(app: string) {
  try {
    return (
      canContinueSSO(app) && !hasCallbackError() && remainingDelay(app) === 0
    );
  } catch {
    return false;
  }
}

/** Gate the local form from the first render, including before effects run. */
export function AutoSignIn({
  showLocalChoice = true,
  app,
  enabled,
  onLogin,
  onError,
  children,
}: {
  showLocalChoice?: boolean;
  app: string;
  enabled: boolean;
  onLogin: (signal: AbortSignal) => Promise<void>;
  onError: (message: string) => void;
  children?: (state: SignInState) => ReactNode;
}) {
  const [cancelled, setCancelled] = useState(false);
  const [failed] = useState(hasCallbackError);
  const [message, setMessage] = useState(() =>
    failed ? "Wen 登录未完成，可重试或使用本地密码。" : "",
  );
  const [pending, setPending] = useState(
    () => enabled && canStartAutomatically(app),
  );
  const consumedError = useRef(false);
  const active = useRef<AbortController | null>(null);
  const callbacks = useRef({ onLogin, onError });
  callbacks.current = { onLogin, onError };
  const cancel = () => {
    suppressAutoSSO(app);
    active.current?.abort();
    setCancelled(true);
    setPending(false);
  };
  useEffect(() => {
    // A callback failure is a local-login state, not another automatic attempt.
    if (failed && !consumedError.current) {
      consumedError.current = true;
      try {
        const url = new URL(location.href);
        if (remainingDelay(app) === 0) recordAttempt(app);
        for (const name of errorParams) url.searchParams.delete(name);
        history.replaceState(history.state, "", url);
      } catch {
        /* Keep the local form if storage/history is unavailable. */
      }
      callbacks.current.onError("Wen 登录未完成，可重试或使用本地密码。");
    }
    if (!enabled || cancelled) return;
    let timer: number | undefined;
    let deadline: number | undefined;
    let away = document.visibilityState !== "visible";
    let disposed = false;
    const fail = (controller: AbortController) => {
      if (
        disposed ||
        controller.signal.aborted ||
        active.current !== controller
      )
        return;
      controller.abort();
      active.current = null;
      clearTimeout(deadline);
      setPending(false);
      setMessage("Wen 登录暂不可用，可重试或使用本地密码。");
      callbacks.current.onError("Wen 登录暂不可用，可重试或使用本地密码。");
    };
    const schedule = (returning = false) => {
      if (document.visibilityState !== "visible" || active.current) return;
      let delay = 0;
      try {
        if (!canContinueSSO(app)) {
          setPending(false);
          return;
        }
        delay = remainingDelay(app);
        if (!returning && (failed || delay > 0)) {
          setPending(false);
          return;
        }
      } catch {
        setPending(false);
        return;
      }
      clearTimeout(timer);
      // Yield only to the next task so StrictMode cleanup/cancellation wins.
      // Do not keep a visible password form on screen for an artificial delay.
      timer = window.setTimeout(() => {
        if (!beginAutoSSO(app)) {
          setPending(false);
          return;
        }
        const controller = new AbortController();
        active.current = controller;
        setPending(true);
        deadline = window.setTimeout(() => fail(controller), 20_000);
        void Promise.resolve()
          .then(() => {
            if (!controller.signal.aborted)
              return callbacks.current.onLogin(controller.signal);
          })
          .catch(() => fail(controller));
      }, delay);
    };
    if (!failed) schedule();
    const leave = () => {
      away = true;
      clearTimeout(timer);
    };
    const resume = () => {
      if (!away || document.visibilityState !== "visible") return;
      away = false;
      schedule(true);
    };
    const visibility = () => {
      if (document.visibilityState === "visible") resume();
      else leave();
    };
    const restore = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      active.current?.abort();
      active.current = null;
      clearTimeout(timer);
      clearTimeout(deadline);
      setPending(false);
    };
    window.addEventListener("blur", leave);
    window.addEventListener("focus", resume);
    window.addEventListener("pageshow", restore);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      disposed = true;
      clearTimeout(timer);
      clearTimeout(deadline);
      active.current?.abort();
      active.current = null;
      window.removeEventListener("blur", leave);
      window.removeEventListener("focus", resume);
      window.removeEventListener("pageshow", restore);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [app, enabled, cancelled, failed]);
  const state = { pending: enabled && !cancelled && pending, cancel, message };
  if (children) return children(state);
  return state.pending ? (
    <AuthProgress
      label="登录中"
      onLocal={showLocalChoice ? cancel : undefined}
    />
  ) : null;
}

// A revoked central session is rejected by the next API request. Also refresh
// idle foreground screens promptly, without polling hidden tabs or overlapping.
export function useSessionRevalidation(
  enabled: boolean,
  refresh: () => Promise<void>,
) {
  const callback = useRef(refresh);
  callback.current = refresh;
  useEffect(() => {
    if (!enabled) return;
    let pending = false;
    const check = () => {
      if (pending || document.visibilityState !== "visible") return;
      pending = true;
      void callback
        .current()
        .catch(() => {})
        .finally(() => {
          pending = false;
        });
    };
    const interval = window.setInterval(check, 15_000);
    window.addEventListener("focus", check);
    document.addEventListener("visibilitychange", check);
    return () => {
      clearInterval(interval);
      window.removeEventListener("focus", check);
      document.removeEventListener("visibilitychange", check);
    };
  }, [enabled]);
}
