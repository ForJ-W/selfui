import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { AuthProgress } from "./auth";
import {
  act,
  fireEvent,
  render,
  screen,
  cleanup,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  AutoSignIn,
  beginAutoSSO,
  canContinueSSO,
  completeSSO,
  manualSSO,
  suppressAutoSSO,
  useSessionRevalidation,
} from "./sso";
beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  history.replaceState(null, "", "/");
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
});
describe("single sign-on navigation guard", () => {
  it("starts at most once across remounts and a failed callback", () => {
    expect(beginAutoSSO("test")).toBe(true);
    expect(beginAutoSSO("test")).toBe(false);
    history.replaceState(null, "", "/?oauth_error=failed");
    sessionStorage.clear();
    expect(beginAutoSSO("test")).toBe(false);
  });
  it("respects a deliberate local login for the current visit", () => {
    suppressAutoSSO("test");
    expect(beginAutoSSO("test")).toBe(false);
    manualSSO("test");
    expect(canContinueSSO("test")).toBe(true);
    history.replaceState(null, "", "/?login=local");
    expect(canContinueSSO("test")).toBe(false);
  });
  it("restores only local hash routes after a successful callback", () => {
    history.replaceState(null, "", "/#/files");
    manualSSO("test");
    history.replaceState({ idx: 4 }, "", "/?oauth=success");
    completeSSO("test");
    expect(location.hash).toBe("#/files");
    expect(history.state).toEqual({ idx: 4 });
    expect(location.search).toBe("");
    sessionStorage.setItem("selfing:test:sso:route", "https://evil.test");
    history.replaceState(null, "", "/?oauth=success");
    completeSSO("test");
    expect(location.pathname).toBe("/");
  });
  it("fails safe when browser storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("disabled");
    });
    expect(beginAutoSSO("test")).toBe(false);
    expect(() => suppressAutoSSO("test")).not.toThrow();
  });
  it("can be cancelled before the automatic redirect", async () => {
    vi.useFakeTimers();
    const login = vi.fn().mockResolvedValue(undefined);
    render(<AutoSignIn app="test" enabled onLogin={login} onError={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "密码登录" }));
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(login).not.toHaveBeenCalled();
  });
  it("does not retry provider failures or run when disabled", async () => {
    vi.useFakeTimers();
    const login = vi.fn().mockRejectedValue(new Error("offline")),
      error = vi.fn();
    const view = render(
      <AutoSignIn app="test" enabled={false} onLogin={login} onError={error} />,
    );
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(login).not.toHaveBeenCalled();
    view.rerender(
      <AutoSignIn app="test" enabled onLogin={login} onError={error} />,
    );
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(login).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledTimes(1);
    view.unmount();
    render(<AutoSignIn app="test" enabled onLogin={login} onError={error} />);
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(login).toHaveBeenCalledTimes(1);
  });
});

describe("SSO recovery after visiting Wen", () => {
  it("waits for a newly opened background tab to become visible", async () => {
    vi.useFakeTimers();
    const visibility = vi
      .spyOn(document, "visibilityState", "get")
      .mockReturnValue("hidden");
    const login = vi.fn().mockResolvedValue(undefined);
    render(<AutoSignIn app="test" enabled onLogin={login} onError={vi.fn()} />);
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(login).not.toHaveBeenCalled();
    visibility.mockReturnValue("visible");
    fireEvent(document, new Event("visibilitychange"));
    await act(async () => {
      vi.advanceTimersByTime(800);
    });
    expect(login).toHaveBeenCalledTimes(1);
  });

  it("does not carry old permanent pauses or attempts into future visits", () => {
    localStorage.setItem("selfing:test:sso:paused", "1");
    sessionStorage.setItem("selfing:test:sso:paused", "previous-document");
    sessionStorage.setItem("selfing:test:sso:attempt", "1");
    expect(beginAutoSSO("test")).toBe(true);
    expect(localStorage.getItem("selfing:test:sso:paused")).toBeNull();
    suppressAutoSSO("test");
    expect(canContinueSSO("test")).toBe(false);
  });
  it("failed callbacks do not loop, but returning from Wen can retry", async () => {
    vi.useFakeTimers();
    const login = vi.fn().mockResolvedValue(undefined);
    manualSSO("test");
    history.replaceState(null, "", "/?oauth_error=failed#/files");
    render(<AutoSignIn app="test" enabled onLogin={login} onError={vi.fn()} />);
    expect(location.search).toBe("");
    expect(location.hash).toBe("#/files");
    await act(async () => {
      vi.advanceTimersByTime(60_000);
    });
    expect(login).not.toHaveBeenCalled();
    fireEvent.blur(window);
    fireEvent.focus(window);
    await act(async () => {
      vi.advanceTimersByTime(800);
    });
    expect(login).toHaveBeenCalledTimes(1);
    await act(async () => {
      vi.advanceTimersByTime(60_000);
    });
    expect(login).toHaveBeenCalledTimes(1);
  });
  it("a local password choice still wins when returning to the tab", async () => {
    vi.useFakeTimers();
    const login = vi.fn().mockResolvedValue(undefined);
    render(<AutoSignIn app="test" enabled onLogin={login} onError={vi.fn()} />);
    suppressAutoSSO("test");
    fireEvent.blur(window);
    fireEvent.focus(window);
    await act(async () => {
      vi.advanceTimersByTime(60_000);
    });
    expect(login).not.toHaveBeenCalled();
  });
  it("bounds a foreground retry without getting stuck forever", async () => {
    vi.useFakeTimers();
    const login = vi.fn().mockResolvedValue(undefined);
    manualSSO("test");
    history.replaceState(null, "", "/?auth_error=rejected");
    render(<AutoSignIn app="test" enabled onLogin={login} onError={vi.fn()} />);
    fireEvent.blur(window);
    fireEvent.focus(window);
    await act(async () => {
      vi.advanceTimersByTime(9999);
    });
    expect(login).not.toHaveBeenCalled();
    await act(async () => {
      vi.advanceTimersByTime(1);
    });
    expect(login).toHaveBeenCalledTimes(1);
  });
});

function SessionProbe({ refresh }: { refresh: () => Promise<void> }) {
  useSessionRevalidation(true, refresh);
  return null;
}
describe("foreground session revalidation", () => {
  it("refreshes on visibility and every 15 seconds, never in hidden tabs", async () => {
    vi.useFakeTimers();
    const visible = vi
      .spyOn(document, "visibilityState", "get")
      .mockReturnValue("visible");
    const refresh = vi.fn().mockResolvedValue(undefined);
    const view = render(<SessionProbe refresh={refresh} />);
    await act(async () => {
      vi.advanceTimersByTime(15_000);
    });
    expect(refresh).toHaveBeenCalledTimes(1);
    visible.mockReturnValue("hidden");
    fireEvent(document, new Event("visibilitychange"));
    await act(async () => {
      vi.advanceTimersByTime(60_000);
    });
    expect(refresh).toHaveBeenCalledTimes(1);
    visible.mockReturnValue("visible");
    await act(async () => {
      fireEvent(document, new Event("visibilitychange"));
    });
    expect(refresh).toHaveBeenCalledTimes(2);
    view.unmount();
    fireEvent.focus(window);
    await act(async () => {
      vi.advanceTimersByTime(15_000);
    });
    expect(refresh).toHaveBeenCalledTimes(2);
  });
  it("does not overlap pending checks from timer/focus/visibility events", async () => {
    vi.useFakeTimers();
    let finish!: () => void;
    const refresh = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finish = resolve;
        }),
    );
    render(<SessionProbe refresh={refresh} />);
    fireEvent.focus(window);
    fireEvent(document, new Event("visibilitychange"));
    await act(async () => {
      vi.advanceTimersByTime(30_000);
    });
    expect(refresh).toHaveBeenCalledTimes(1);
    await act(async () => {
      finish();
    });
    fireEvent.focus(window);
    expect(refresh).toHaveBeenCalledTimes(2);
    await act(async () => {
      finish();
    });
  });
});

function SignInProbe({
  onLogin,
  onError = () => {},
  enabled = true,
}: {
  onLogin: (signal: AbortSignal) => Promise<void>;
  onError?: (message: string) => void;
  enabled?: boolean;
}) {
  return (
    <AutoSignIn
      app="test"
      enabled={enabled}
      onLogin={onLogin}
      onError={onError}
    >
      {({ pending, cancel }) =>
        pending ? (
          <AuthProgress label="登录中" onLocal={cancel} />
        ) : (
          <form>
            <label>
              用户名
              <input name="username" />
            </label>
          </form>
        )
      }
    </AutoSignIn>
  );
}

describe("SSO form gate", () => {
  it("hides the local form even in the first render before effects run", () => {
    const html = renderToString(<SignInProbe onLogin={vi.fn()} />);
    expect(html).toContain("登录中");
    expect(html).not.toContain("<form");
    expect(html).not.toContain('name="username"');
  });
  it("starts on the next task without an artificial 800ms wait, once under StrictMode", async () => {
    vi.useFakeTimers();
    const login = vi.fn().mockResolvedValue(undefined);
    render(
      <StrictMode>
        <SignInProbe onLogin={login} />
      </StrictMode>,
    );
    expect(screen.queryByLabelText("用户名")).toBeNull();
    await act(async () => {
      vi.advanceTimersByTime(0);
    });
    expect(login).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("status")).toHaveTextContent("登录中");
    fireEvent.blur(window);
    fireEvent.focus(window);
    await act(async () => {
      vi.advanceTimersByTime(1000);
    });
    expect(login).toHaveBeenCalledTimes(1);
    expect(screen.queryByLabelText("用户名")).toBeNull();
  });
  it("cancels an in-flight start and ignores its late rejection", async () => {
    vi.useFakeTimers();
    let signal!: AbortSignal, reject!: (e: Error) => void;
    const error = vi.fn();
    const login = vi.fn((s: AbortSignal) => {
      signal = s;
      return new Promise<void>((_, r) => {
        reject = r;
      });
    });
    render(<SignInProbe onLogin={login} onError={error} />);
    await act(async () => {
      vi.advanceTimersByTime(0);
    });
    fireEvent.click(screen.getByRole("button", { name: "密码登录" }));
    expect(signal.aborted).toBe(true);
    expect(screen.getByLabelText("用户名")).toBeInTheDocument();
    await act(async () => {
      reject(new Error("late"));
    });
    expect(error).not.toHaveBeenCalled();
    fireEvent.blur(window);
    fireEvent.focus(window);
    await act(async () => {
      vi.advanceTimersByTime(30_000);
    });
    expect(login).toHaveBeenCalledTimes(1);
  });
  it("falls back to the local form when the start endpoint fails", async () => {
    vi.useFakeTimers();
    const error = vi.fn();
    render(
      <SignInProbe
        onLogin={vi.fn().mockRejectedValue(new Error("offline"))}
        onError={error}
      />,
    );
    await act(async () => {
      vi.advanceTimersByTime(0);
    });
    expect(screen.getByLabelText("用户名")).toBeInTheDocument();
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "Wen 登录暂不可用，可重试或使用本地密码。",
    );
  });
  it("bounds a stalled start to 20 seconds and aborts it", async () => {
    vi.useFakeTimers();
    let signal!: AbortSignal;
    const error = vi.fn();
    render(
      <SignInProbe
        onLogin={(s) => {
          signal = s;
          return new Promise(() => {});
        }}
        onError={error}
      />,
    );
    await act(async () => {
      vi.advanceTimersByTime(0);
    });
    await act(async () => {
      vi.advanceTimersByTime(19_999);
    });
    expect(screen.queryByLabelText("用户名")).toBeNull();
    await act(async () => {
      vi.advanceTimersByTime(1);
    });
    expect(signal.aborted).toBe(true);
    expect(screen.getByLabelText("用户名")).toBeInTheDocument();
    expect(error).toHaveBeenCalledTimes(1);
  });
  it("aborts unmounted requests without reporting a stale error", async () => {
    vi.useFakeTimers();
    let signal!: AbortSignal, reject!: (e: Error) => void;
    const error = vi.fn();
    const view = render(
      <SignInProbe
        onLogin={(s) => {
          signal = s;
          return new Promise<void>((_, r) => {
            reject = r;
          });
        }}
        onError={error}
      />,
    );
    await act(async () => {
      vi.advanceTimersByTime(0);
    });
    view.unmount();
    expect(signal.aborted).toBe(true);
    await act(async () => {
      reject(new Error("late"));
    });
    expect(error).not.toHaveBeenCalled();
  });
  it.each(["oauth_error", "auth_error", "error"])(
    "renders local login immediately on %s callbacks",
    (name) => {
      history.replaceState(null, "", `/?${name}=rejected#/account`);
      const login = vi.fn(),
        error = vi.fn();
      render(<SignInProbe onLogin={login} onError={error} />);
      expect(screen.getByLabelText("用户名")).toBeInTheDocument();
      expect(location.search).toBe("");
      expect(location.hash).toBe("#/account");
      expect(login).not.toHaveBeenCalled();
      expect(error).toHaveBeenCalledTimes(1);
    },
  );
  it("shows local login immediately during the retry cooldown", () => {
    manualSSO("test");
    render(<SignInProbe onLogin={vi.fn()} />);
    expect(screen.getByLabelText("用户名")).toBeInTheDocument();
    expect(screen.queryByRole("status")).toBeNull();
  });
  it("does not hide disabled SSO or a deliberate local login", () => {
    const view = render(<SignInProbe enabled={false} onLogin={vi.fn()} />);
    expect(screen.getByLabelText("用户名")).toBeInTheDocument();
    view.unmount();
    history.replaceState(null, "", "/?login=local");
    render(<SignInProbe onLogin={vi.fn()} />);
    expect(screen.getByLabelText("用户名")).toBeInTheDocument();
  });
  it("leaves the waiting state when the document is restored from back/forward cache", async () => {
    vi.useFakeTimers();
    const login = vi.fn().mockResolvedValue(undefined);
    render(<SignInProbe onLogin={login} />);
    await act(async () => {
      vi.advanceTimersByTime(0);
    });
    fireEvent(window, new PageTransitionEvent("pageshow", { persisted: true }));
    expect(screen.getByLabelText("用户名")).toBeInTheDocument();
    expect(login).toHaveBeenCalledTimes(1);
  });
});
