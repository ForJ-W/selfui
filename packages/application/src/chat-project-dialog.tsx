import { useId, useRef, useState, type FormEvent } from "react";
import { Button, Dialog, Input } from "@selfui/core";
import { getErrorMessage } from "@selfui/utils";

/** Mount while open. Creation and project naming policy are supplied by the host. */
export function ChatProjectDialog({
  description,
  onClose,
  onCreate,
  validate,
}: {
  description?: string;
  onClose: () => void;
  onCreate: (title: string) => void | Promise<void>;
  validate?: (title: string) => string | undefined;
}) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const pending = useRef(false);
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const name = title.trim();
  const invalid = name ? validate?.(name) : undefined;
  const message = invalid || error;
  const save = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (pending.current || !name || invalid) return;
    pending.current = true;
    setBusy(true);
    setError("");
    try {
      await onCreate(name);
      onClose();
    } catch (cause) {
      setError(getErrorMessage(cause));
    } finally {
      pending.current = false;
      setBusy(false);
    }
  };
  return (
    <Dialog
      open
      onOpenChange={(open) => !open && !pending.current && onClose()}
      title="添加项目"
      description={description}
      busy={busy}
      initialFocus={input}
    >
      <form className="sf-chat-dialog-form" onSubmit={save}>
        <label htmlFor={id}>项目名称</label>
        <Input
          id={id}
          ref={input}
          value={title}
          disabled={busy}
          maxLength={80}
          aria-invalid={Boolean(invalid) || undefined}
          aria-describedby={message ? `${id}-error` : undefined}
          onChange={(event) => {
            setTitle(event.target.value);
            setError("");
          }}
        />
        {message && (
          <p id={`${id}-error`} role="alert">
            {message}
          </p>
        )}
        <div className="sf-chat-dialog-actions">
          <Button disabled={busy} onClick={onClose}>
            取消
          </Button>
          <Button
            variant="primary"
            type="submit"
            busy={busy}
            disabled={!name || Boolean(invalid)}
          >
            添加
          </Button>
        </div>
      </form>
    </Dialog>
  );
}
