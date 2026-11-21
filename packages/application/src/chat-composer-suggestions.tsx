import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { AppWindow, AtSign, FileText, Folder, Sparkles } from "lucide-react";
import type { ChatComposerCommand } from "./chat-composer-interaction";

export type ChatComposerMentionKind =
  | "file"
  | "folder"
  | "skill"
  | "app"
  | "mention";

export type ChatComposerMention = {
  id: string;
  label: string;
  description?: string;
  insertText?: string;
  kind?: ChatComposerMentionKind;
  icon?: ReactNode;
};

type SuggestionState = {
  kind: "command" | "mention";
  key: string;
  start: number;
  query: string;
};

type SuggestionPickerSnapshot =
  | {
      kind: "command";
      key: string;
      options: readonly ChatComposerCommand[];
    }
  | {
      kind: "mention";
      key: string;
      options: readonly ChatComposerMention[];
    };

const mentionIcons: Record<ChatComposerMentionKind, ReactNode> = {
  file: <FileText aria-hidden="true" />,
  folder: <Folder aria-hidden="true" />,
  skill: <Sparkles aria-hidden="true" />,
  app: <AppWindow aria-hidden="true" />,
  mention: <AtSign aria-hidden="true" />,
};

/**
 * Shared composer trigger state for slash commands and @ mentions. It owns
 * filtering, keyboard navigation and insertion; hosts only supply the options.
 */
export function useChatComposerSuggestions({
  value,
  onValueChange,
  editorRef,
  commands = [],
  mentions = [],
  onMentionSelect,
  maxResults = 10,
}: {
  value: string;
  onValueChange: (value: string) => void;
  editorRef?: RefObject<HTMLTextAreaElement | null>;
  commands?: readonly ChatComposerCommand[];
  mentions?: readonly ChatComposerMention[];
  onMentionSelect?: (mention: ChatComposerMention) => void;
  maxResults?: number;
}) {
  const id = useId();
  const [cursor, setCursor] = useState(value.length);
  const [dismissed, setDismissed] = useState<string>();
  const [active, setActive] = useState<{ key: string; index: number }>();

  const mentionMatch = useMemo(() => {
    const before = value.slice(0, Math.max(0, Math.min(cursor, value.length)));
    const match = /(?:^|[\s(])@([^\s@]*)$/.exec(before);
    if (!match) return undefined;
    const start = before.length - match[1].length - 1;
    return { start, query: match[1] };
  }, [cursor, value]);

  const commandMatch = useMemo(() => {
    const match = /^\/([^\s/]*)$/.exec(value);
    return match ? { start: 0, query: match[1] } : undefined;
  }, [value]);

  const mentionKey = mentionMatch
    ? `mention:${mentionMatch.start}:${mentionMatch.query}`
    : undefined;
  const commandKey = commandMatch
    ? `command:${commandMatch.query}`
    : undefined;
  const mentionOpen = Boolean(
    mentionMatch &&
      mentions.length &&
      dismissed !== mentionKey,
  );
  const commandOpen = Boolean(
    !mentionOpen &&
      commandMatch &&
      commands.length &&
      dismissed !== commandKey,
  );
  const kind = mentionOpen ? "mention" : commandOpen ? "command" : undefined;

  const mentionOptions = mentionOpen
    ? mentions
        .filter((mention) => {
          const query = mentionMatch!.query.toLocaleLowerCase();
          return (
            mention.label.toLocaleLowerCase().includes(query) ||
            mention.id.toLocaleLowerCase().includes(query) ||
            mention.description?.toLocaleLowerCase().includes(query)
          );
        })
        .slice(0, maxResults)
    : [];
  const commandOptions = commandOpen
    ? commands
        .filter((command) => {
          const query = commandMatch!.query.toLocaleLowerCase();
          return (
            command.id.toLocaleLowerCase().startsWith(query) ||
            command.label.toLocaleLowerCase().includes(query)
          );
        })
        .slice(0, maxResults)
    : [];
  const optionCount =
    kind === "mention" ? mentionOptions.length : commandOptions.length;
  const key = kind === "mention" ? mentionKey : commandKey;
  const index =
    key && active?.key === key
      ? Math.min(Math.max(0, active.index), Math.max(0, optionCount - 1))
      : 0;
  const suggestion: SuggestionState | undefined =
    kind === "mention" && mentionMatch && mentionKey
      ? { kind, key: mentionKey, ...mentionMatch }
      : kind === "command" && commandMatch && commandKey
        ? { kind, key: commandKey, ...commandMatch }
        : undefined;
  const livePicker: SuggestionPickerSnapshot | undefined =
    suggestion?.kind === "mention"
      ? { kind: "mention", key: suggestion.key, options: mentionOptions }
      : suggestion?.kind === "command"
        ? { kind: "command", key: suggestion.key, options: commandOptions }
        : undefined;
  const pickerOpen = Boolean(livePicker);
  const lastPicker = useRef<SuggestionPickerSnapshot | undefined>(undefined);
  if (livePicker) lastPicker.current = livePicker;
  const [pickerMounted, setPickerMounted] = useState(pickerOpen);
  useEffect(() => {
    if (pickerOpen) {
      setPickerMounted(true);
      return;
    }
    if (!pickerMounted) return;
    // Keep the closed snapshot until every supported motion profile has settled.
    const timer = setTimeout(() => setPickerMounted(false), 600);
    return () => clearTimeout(timer);
  }, [pickerMounted, pickerOpen]);
  const displayedPicker = livePicker ?? lastPicker.current;

  const updateCursor = () => {
    const position = editorRef?.current?.selectionStart;
    if (position !== undefined && position !== null) setCursor(position);
  };

  const dismiss = () => {
    if (suggestion) setDismissed(suggestion.key);
    setActive(undefined);
  };

  const select = (position: number) => {
    if (!suggestion) return;
    if (suggestion.kind === "command") {
      const item = commandOptions[position];
      if (!item) return;
      setDismissed(suggestion.key);
      item.onSelect();
      return;
    }
    const item = mentionOptions[position];
    if (!item) return;
    const insertion = `@${item.insertText ?? item.label} `;
    const end = Math.max(cursor, suggestion.start + suggestion.query.length + 1);
    const next = `${value.slice(0, suggestion.start)}${insertion}${value.slice(end)}`;
    const nextCursor = suggestion.start + insertion.length;
    setDismissed(suggestion.key);
    setActive(undefined);
    onValueChange(next);
    onMentionSelect?.(item);
    requestAnimationFrame(() => {
      editorRef?.current?.focus();
      editorRef?.current?.setSelectionRange(nextCursor, nextCursor);
      setCursor(nextCursor);
    });
  };

  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (
      !suggestion ||
      !optionCount ||
      event.nativeEvent.isComposing ||
      event.keyCode === 229
    )
      return;
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      dismiss();
    } else if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setActive({
        key: suggestion.key,
        index:
          (index + (event.key === "ArrowDown" ? 1 : -1) + optionCount) %
          optionCount,
      });
    } else if (
      (event.key === "Enter" && !event.shiftKey) ||
      event.key === "Tab"
    ) {
      event.preventDefault();
      select(index);
    }
  };

  const picker = pickerMounted && displayedPicker ? (
    <div
      className="sf-chat-command-picker sf-chat-suggestion-picker"
      aria-hidden={!pickerOpen}
      data-open={pickerOpen ? "" : undefined}
      inert={!pickerOpen}
    >
      {!displayedPicker.options.length && (
        <p role="status">
          {displayedPicker.kind === "mention"
            ? "没有匹配的上下文"
            : "没有匹配的命令"}
        </p>
      )}
      <ul
        role="listbox"
        aria-label={
          displayedPicker.kind === "mention" ? "提及上下文" : "斜杠命令"
        }
        id={id}
      >
        {displayedPicker.kind === "mention"
          ? displayedPicker.options.map((item, position) => (
              <li
                key={item.id}
                id={`${id}-${position}`}
                role="option"
                aria-selected={position === index}
              >
                <button
                  type="button"
                  tabIndex={-1}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() =>
                    setActive({ key: displayedPicker.key, index: position })
                  }
                  onClick={() => select(position)}
                >
                  <span className="sf-chat-suggestion-icon" aria-hidden="true">
                    {item.icon ?? mentionIcons[item.kind ?? "mention"]}
                  </span>
                  <span className="sf-chat-suggestion-copy">
                    <strong>@{item.label}</strong>
                    {item.description && <small>{item.description}</small>}
                  </span>
                  {item.kind && (
                    <span className="sf-chat-suggestion-meta">
                      {item.kind === "file"
                        ? "文件"
                        : item.kind === "folder"
                          ? "文件夹"
                          : item.kind === "skill"
                            ? "技能"
                            : item.kind === "app"
                              ? "应用"
                              : "上下文"}
                    </span>
                  )}
                </button>
              </li>
            ))
          : displayedPicker.options.map((item, position) => (
              <li
                key={item.id}
                id={`${id}-${position}`}
                role="option"
                aria-selected={position === index}
              >
                <button
                  type="button"
                  tabIndex={-1}
                  onMouseDown={(event) => event.preventDefault()}
                  onMouseEnter={() =>
                    setActive({ key: displayedPicker.key, index: position })
                  }
                  onClick={() => select(position)}
                >
                  <code>/{item.id}</code>
                  <span className="sf-chat-suggestion-copy">
                    <strong>{item.label}</strong>
                    {item.description && <small>{item.description}</small>}
                  </span>
                </button>
              </li>
            ))}
      </ul>
    </div>
  ) : null;

  return {
    open: Boolean(suggestion),
    kind,
    index,
    picker,
    reset: () => {
      setDismissed(undefined);
      setActive(undefined);
      setCursor(value.length);
    },
    editorProps: {
      "aria-controls": suggestion ? id : undefined,
      "aria-activedescendant":
        suggestion && optionCount ? `${id}-${index}` : undefined,
      onKeyDown,
      onClick: updateCursor,
      onKeyUp: updateCursor,
      onSelect: updateCursor,
    },
  };
}