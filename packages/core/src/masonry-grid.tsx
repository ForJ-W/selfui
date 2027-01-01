import {
  Children,
  isValidElement,
  useMemo,
  type CSSProperties,
  type ReactNode,
} from "react";
import { cn } from "./cn";

export type MasonryGridProps = {
  columns?: number;
  gap?: "compact" | "default" | "relaxed";
  className?: string;
  children: ReactNode;
};

export function MasonryGrid({
  columns = 1,
  gap = "default",
  className,
  children,
}: MasonryGridProps) {
  const columnCount = Math.max(1, Math.floor(columns || 1));
  const distributed = useMemo(() => {
    const items = Children.toArray(children);
    const cols: ReactNode[][] = Array.from({ length: columnCount }, () => []);
    items.forEach((child, idx) => {
      cols[idx % columnCount]!.push(child);
    });
    return cols;
  }, [children, columnCount]);

  const style = {
    "--ui-masonry-columns": String(columnCount),
  } as CSSProperties;

  return (
    <div
      className={cn("ui-masonry-grid", className)}
      data-gap={gap}
      style={style}
    >
      {distributed.map((col, colIndex) => (
        <div key={colIndex} className="ui-masonry-column">
          {col.map((node, itemIndex) => (
            <div
              key={
                isValidElement(node) && node.key != null
                  ? String(node.key)
                  : itemIndex
              }
              className="ui-masonry-item"
            >
              {node}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
