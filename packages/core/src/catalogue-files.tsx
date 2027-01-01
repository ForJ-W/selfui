import { useRef, useState, type ReactNode } from "react";
import { File as FileIcon, Upload, X } from "lucide-react";
import { cn } from "./cn";
import { Button } from "./index";
import type { ControlSize } from "./types";

export type FilePickerProps = {
  label?: string;
  accept?: string;
  multiple?: boolean;
  disabled?: boolean;
  icon?: ReactNode;
  iconOnly?: boolean;
  size?: ControlSize;
  onFiles: (files: File[]) => void;
  className?: string;
};

// Like the native picker, this is input guidance. The consumer must validate
// the selected file again before opening, storing, or sending it elsewhere.
function matchesAccept(file: File, accept: string) {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  const rules = accept
    .toLowerCase()
    .split(",")
    .map((rule) => rule.trim())
    .filter(Boolean);
  return (
    !rules.length ||
    rules.some(
      (rule) =>
        rule === "*/*" ||
        (rule.startsWith(".")
          ? name.endsWith(rule)
          : rule.endsWith("/*")
            ? type.startsWith(rule.slice(0, -1))
            : type === rule),
    )
  );
}

function useFileChooser({
  label,
  disabled,
  multiple,
  accept,
  onFiles,
}: Required<Pick<FilePickerProps, "label">> & FilePickerProps) {
  const ref = useRef<HTMLInputElement>(null);
  function select(files: File[]) {
    if (disabled) return;
    const accepted = accept
      ? files.filter((file) => matchesAccept(file, accept))
      : files;
    if (accepted.length) onFiles(multiple ? accepted : accepted.slice(0, 1));
  }
  return {
    select,
    choose: () => {
      if (!disabled) ref.current?.click();
    },
    input: (
      <input
        ref={ref}
        hidden
        type="file"
        aria-label={label}
        disabled={disabled}
        accept={accept}
        multiple={multiple}
        onChange={({ currentTarget }) => {
          const files = Array.from(currentTarget.files ?? []);
          currentTarget.value = "";
          select(files);
        }}
      />
    ),
  };
}

export function FilePicker({
  label = "选择文件",
  multiple = true,
  icon,
  iconOnly = false,
  size,
  className,
  ...props
}: FilePickerProps) {
  const file = useFileChooser({ ...props, label, multiple });
  return (
    <div className={cn("ui-catalogue-file-picker", className)}>
      {file.input}
      <Button
        variant={iconOnly ? "ghost" : undefined}
        size={iconOnly ? "icon" : size}
        aria-label={iconOnly ? label : undefined}
        title={iconOnly ? label : undefined}
        disabled={props.disabled}
        onClick={file.choose}
      >
        {icon ?? <Upload aria-hidden="true" />}
        {!iconOnly && label}
      </Button>
    </div>
  );
}

export type FileDropzoneProps = FilePickerProps & { description?: ReactNode };
export function FileDropzone({
  label = "添加文件",
  multiple = true,
  className,
  description,
  ...props
}: FileDropzoneProps) {
  const [dragging, setDragging] = useState(false);
  const file = useFileChooser({ ...props, label, multiple });
  return (
    <div
      className={cn("ui-catalogue-dropzone", className)}
      role="group"
      aria-label={label}
      aria-disabled={props.disabled || undefined}
      data-dragging={(!props.disabled && dragging) || undefined}
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = props.disabled ? "none" : "copy";
        if (!props.disabled) setDragging(true);
      }}
      onDragLeave={(event) => {
        if (
          event.relatedTarget instanceof Node &&
          event.currentTarget.contains(event.relatedTarget)
        )
          return;
        setDragging(false);
      }}
      onDrop={(event) => {
        // Do not let an unsuccessful drop navigate away from the host page.
        event.preventDefault();
        setDragging(false);
        file.select(Array.from(event.dataTransfer.files));
      }}
    >
      {file.input}
      <Button disabled={props.disabled} onClick={file.choose}>
        <Upload aria-hidden="true" />
        {label}
      </Button>
      {description && <p>{description}</p>}
    </div>
  );
}

export type SelectedFile = {
  name: string;
  size?: number;
  lastModified?: number;
};
export type SelectedFilesProps = {
  files: readonly SelectedFile[];
  onRemove?: (index: number) => void;
  disabled?: boolean;
  className?: string;
};
export function SelectedFiles({
  files,
  onRemove,
  disabled,
  className,
}: SelectedFilesProps) {
  if (!files.length) return null;
  return (
    <ul className={cn("ui-catalogue-files", className)} aria-label="已选文件">
      {files.map((file, index) => (
        <li key={`${index}:${file.name}:${file.lastModified ?? ""}`}>
          <FileIcon size={18} aria-hidden="true" />
          <div>
            <span title={file.name}>{file.name}</span>
            {file.size !== undefined && (
              <small>
                {file.size < 1024
                  ? `${file.size} B`
                  : `${Math.ceil(file.size / 1024)} KB`}
              </small>
            )}
          </div>
          {onRemove && (
            <Button
              size="icon"
              variant="ghost"
              disabled={disabled}
              aria-label={`移除 ${file.name}`}
              onClick={() => onRemove(index)}
            >
              <X aria-hidden="true" />
            </Button>
          )}
        </li>
      ))}
    </ul>
  );
}
