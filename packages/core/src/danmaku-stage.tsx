import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type Ref,
} from "react";
import { cn } from "./cn";

export type DanmakuPlayState = "playing" | "paused" | "stopped";

export type DanmakuStageHandle<T = unknown> = {
  play: () => void;
  pause: () => void;
  stop: () => void;
  show: () => void;
  hide: () => void;
  reset: () => void;
  resize: () => void;
  add: (item: T) => void;
  push: (item: T) => void;
  insert: (item: T, channel?: number) => void;
  getPlayState: () => DanmakuPlayState;
};

export type DanmakuStageProps<T = unknown> = {
  items: readonly T[];
  renderItem?: (item: T, index: number) => ReactNode;
  channels?: number;
  autoplay?: boolean;
  loop?: boolean;
  paused?: boolean;
  hidden?: boolean;
  speeds?: number;
  debounce?: number;
  fontSize?: number;
  top?: number;
  right?: number;
  rowHeight?: number;
  randomChannel?: boolean;
  suspendOnHover?: boolean;
  onListEnd?: () => void;
  onPlayEnd?: () => void;
  onItemHover?: (item: T, index: number) => void;
  onItemLeave?: (item: T, index: number) => void;
  className?: string;
  children?: ReactNode;
};

type ActiveEntry<T> = {
  uid: number;
  item: T;
  sourceIndex: number;
  channel: number;
  durationSec: number;
  startX: number;
  spawnedAt: number;
};

function computeEffectiveSpeed(baseSpeed: number, width: number): number {
  if (width < 320) return baseSpeed * 0.25;
  if (width < 960) return baseSpeed * 0.5;
  if (width >= 1920) return baseSpeed;
  const scaleFactor = 0.5 + ((width - 960) / (1920 - 960)) * 0.5;
  return baseSpeed * scaleFactor;
}

function DanmakuItemNode<T>({
  entry,
  topPx,
  fontSize,
  hovered,
  onMeasure,
  onAnimationEnd,
  onMouseEnter,
  onMouseLeave,
  children,
}: {
  entry: ActiveEntry<T>;
  topPx: number;
  fontSize: number;
  hovered: boolean;
  onMeasure: (entry: ActiveEntry<T>, width: number, el: HTMLDivElement) => void;
  onAnimationEnd: (uid: number) => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  children: ReactNode;
}) {
  const itemRef = useRef<HTMLDivElement | null>(null);

  useLayoutEffect(() => {
    const el = itemRef.current;
    if (!el) return;
    const report = () => {
      const measured = Math.ceil(el.offsetWidth || el.getBoundingClientRect().width || 0);
      if (measured > 0) {
        onMeasure(entry, measured, el);
      }
    };
    report();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(report);
    observer.observe(el);
    return () => observer.disconnect();
  }, [entry, onMeasure]);

  const style: CSSProperties = {
    top: `${topPx}px`,
    fontSize: `${fontSize}px`,
    "--dm-duration": `${entry.durationSec}s`,
    "--dm-start-x": `${entry.startX}px`,
  } as CSSProperties;

  return (
    <div
      ref={itemRef}
      className="ui-danmaku-item"
      style={style}
      data-hovered={hovered ? "true" : undefined}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) {
          onAnimationEnd(entry.uid);
        }
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {children}
    </div>
  );
}

function DanmakuStageInner<T>(
  {
    items,
    renderItem,
    channels = 0,
    autoplay = true,
    loop = false,
    paused: controlledPaused,
    hidden: controlledHidden,
    speeds = 200,
    debounce = 100,
    fontSize = 18,
    top = 4,
    right = 0,
    rowHeight = 48,
    randomChannel = false,
    suspendOnHover = true,
    onListEnd,
    onPlayEnd,
    onItemHover,
    onItemLeave,
    className,
    children,
  }: DanmakuStageProps<T>,
  ref: Ref<DanmakuStageHandle<T>>,
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [size, setSize] = useState({ width: 800, height: 320 });
  const [internalPaused, setInternalPaused] = useState(!autoplay);
  const [imperativePaused, setImperativePaused] = useState<boolean | null>(null);
  const [internalHidden, setInternalHidden] = useState(false);
  const [stopped, setStopped] = useState(!autoplay);
  const [activeEntries, setActiveEntries] = useState<ActiveEntry<T>[]>([]);
  const [hoveredUid, setHoveredUid] = useState<number | null>(null);

  const itemsRef = useRef<T[]>([...items]);
  const indexRef = useRef(0);
  const uidRef = useRef(1);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const channelReadyAtRef = useRef<Map<number, number>>(new Map());
  const channelLastUidRef = useRef<Map<number, number>>(new Map());
  const channelLastElRef = useRef<Map<number, HTMLDivElement>>(new Map());
  const pausedAtRef = useRef<number | null>(null);
  const listEndedRef = useRef(false);
  const prevControlledPausedRef = useRef(controlledPaused);

  useEffect(() => {
    if (prevControlledPausedRef.current !== controlledPaused) {
      prevControlledPausedRef.current = controlledPaused;
      setImperativePaused(null);
    }
  }, [controlledPaused]);

  const paused = imperativePaused ?? controlledPaused ?? internalPaused;
  const hidden = controlledHidden ?? internalHidden;
  const pausedRef = useRef(paused);
  const stoppedRef = useRef(stopped);
  pausedRef.current = paused;
  stoppedRef.current = stopped;

  useEffect(() => {
    if (paused) {
      if (pausedAtRef.current === null) {
        pausedAtRef.current = Date.now();
      }
      return;
    }
    if (pausedAtRef.current !== null) {
      const delta = Math.max(0, Date.now() - pausedAtRef.current);
      pausedAtRef.current = null;
      if (delta > 0) {
        channelReadyAtRef.current.forEach((readyAt, channel) => {
          channelReadyAtRef.current.set(channel, readyAt + delta);
        });
      }
    }
  }, [paused]);

  useEffect(() => {
    itemsRef.current = [...items];
    if (indexRef.current >= items.length) {
      listEndedRef.current = false;
    }
  }, [items]);

  const measure = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    const width = el.clientWidth;
    const height = el.clientHeight;
    if (width > 0 && height > 0) {
      setSize((prev) =>
        prev.width === width && prev.height === height ? prev : { width, height },
      );
    }
  }, []);

  useEffect(() => {
    measure();
    if (typeof ResizeObserver === "undefined" || !containerRef.current) return;
    const observer = new ResizeObserver(measure);
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [measure]);

  const effectiveRowHeight = Math.max(24, rowHeight);
  const maxChannels = Math.max(1, Math.floor(size.height / (effectiveRowHeight + top)));
  const channelCount = channels > 0 ? Math.max(1, channels) : maxChannels;

  const pickChannel = useCallback(
    (preferred?: number): number => {
      if (preferred !== undefined && preferred >= 0 && preferred < channelCount) {
        return preferred;
      }
      const now = Date.now();
      const minGap = Math.max(48, right);
      const isChannelFree = (c: number): boolean => {
        if ((channelReadyAtRef.current.get(c) ?? 0) > now) {
          return false;
        }
        const lastEl = channelLastElRef.current.get(c);
        const stageEl = containerRef.current;
        if (lastEl && lastEl.isConnected && stageEl) {
          const stageRect = stageEl.getBoundingClientRect();
          if (stageRect.width > 0) {
            const lastRect = lastEl.getBoundingClientRect();
            if (lastRect.width > 0 && lastRect.right > stageRect.right - minGap) {
              return false;
            }
          }
        }
        return true;
      };
      if (randomChannel) {
        const free: number[] = [];
        for (let c = 0; c < channelCount; c += 1) {
          if (isChannelFree(c)) {
            free.push(c);
          }
        }
        if (free.length === 0) return -1;
        return free[Math.floor(Math.random() * free.length)]!;
      }
      for (let c = 0; c < channelCount; c += 1) {
        if (isChannelFree(c)) {
          return c;
        }
      }
      return -1;
    },
    [channelCount, randomChannel, right],
  );

  const handleMeasureItem = useCallback(
    (entry: ActiveEntry<T>, measuredWidth: number, el: HTMLDivElement) => {
      const stageWidth = entry.startX;
      const speed = Math.max(20, computeEffectiveSpeed(speeds, stageWidth));
      const distance = stageWidth + measuredWidth + 40;
      const durationSec = Math.max(4, Number((distance / speed).toFixed(2)));
      el.style.setProperty("--dm-duration", `${durationSec}s`);
      if (channelLastUidRef.current.get(entry.channel) === entry.uid) {
        channelLastElRef.current.set(entry.channel, el);
        const gap = Math.max(80, right);
        const cooldownMs = Math.max(1200, Math.round(((measuredWidth + gap) / speed) * 1000));
        channelReadyAtRef.current.set(entry.channel, entry.spawnedAt + cooldownMs);
      }
    },
    [right, speeds],
  );

  const spawn = useCallback(
    (item: T, sourceIndex: number, preferredChannel?: number): boolean => {
      const channel = pickChannel(preferredChannel);
      if (channel < 0) return false;
      const now = Date.now();
      const uid = uidRef.current++;
      const speed = Math.max(20, computeEffectiveSpeed(speeds, size.width));
      const estimatedItemWidth = Math.max(220, right + 260);
      const cooldownMs = Math.max(
        2600,
        Math.round(((estimatedItemWidth + 80) / speed) * 1000),
      );
      channelLastUidRef.current.set(channel, uid);
      channelReadyAtRef.current.set(channel, now + cooldownMs);
      const distance = size.width + estimatedItemWidth + 40;
      const durationSec = Math.max(4, Number((distance / speed).toFixed(2)));
      const entry: ActiveEntry<T> = {
        uid,
        item,
        sourceIndex,
        channel,
        durationSec,
        startX: size.width,
        spawnedAt: now,
      };
      setActiveEntries((prev) => [...prev.slice(-80), entry]);
      return true;
    },
    [pickChannel, right, size.width, speeds],
  );

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const tick = useCallback(() => {
    if (pausedRef.current || stoppedRef.current) return;
    const list = itemsRef.current;
    if (!list.length) return;
    if (indexRef.current >= list.length) {
      if (!listEndedRef.current) {
        listEndedRef.current = true;
        onListEnd?.();
      }
      if (!loop) {
        return;
      }
      indexRef.current = 0;
      listEndedRef.current = false;
    }
    const idx = indexRef.current;
    if (!spawn(list[idx]!, idx)) return;
    indexRef.current = idx + 1;
  }, [loop, onListEnd, spawn]);

  const startTimer = useCallback(() => {
    stopTimer();
    const interval = Math.max(80, debounce);
    timerRef.current = setInterval(tick, interval);
  }, [debounce, stopTimer, tick]);

  useEffect(() => {
    if (!paused && !stopped) {
      startTimer();
    } else {
      stopTimer();
    }
    return stopTimer;
  }, [paused, startTimer, stopTimer, stopped]);

  const handleAnimationEnd = useCallback(
    (uid: number) => {
      for (const [channel, lastUid] of channelLastUidRef.current.entries()) {
        if (lastUid === uid) {
          channelLastElRef.current.delete(channel);
          channelLastUidRef.current.delete(channel);
        }
      }
      setActiveEntries((prev) => {
        const next = prev.filter((entry) => entry.uid !== uid);
        if (!loop && next.length === 0 && indexRef.current >= itemsRef.current.length) {
          onPlayEnd?.();
        }
        return next;
      });
    },
    [loop, onPlayEnd],
  );

  useImperativeHandle(
    ref,
    () => ({
      play: () => {
        setStopped(false);
        setInternalPaused(false);
        setImperativePaused(controlledPaused !== undefined ? false : null);
        stoppedRef.current = false;
        pausedRef.current = false;
        startTimer();
      },
      pause: () => {
        setInternalPaused(true);
        setImperativePaused(true);
        pausedRef.current = true;
      },
      stop: () => {
        stopTimer();
        setStopped(true);
        setInternalPaused(true);
        setImperativePaused(true);
        stoppedRef.current = true;
        pausedRef.current = true;
        indexRef.current = 0;
        listEndedRef.current = false;
        channelReadyAtRef.current.clear();
        channelLastUidRef.current.clear();
        channelLastElRef.current.clear();
        pausedAtRef.current = null;
        setActiveEntries([]);
      },
      show: () => setInternalHidden(false),
      hide: () => setInternalHidden(true),
      reset: () => {
        indexRef.current = 0;
        listEndedRef.current = false;
        channelReadyAtRef.current.clear();
        channelLastUidRef.current.clear();
        channelLastElRef.current.clear();
        pausedAtRef.current = pausedRef.current ? Date.now() : null;
        setActiveEntries([]);
        measure();
      },
      resize: measure,
      add: (item) => {
        itemsRef.current.push(item);
      },
      push: (item) => {
        const idx = itemsRef.current.length;
        itemsRef.current.push(item);
        spawn(item, idx);
      },
      insert: (item, channel) => {
        const idx = indexRef.current;
        itemsRef.current.splice(idx, 0, item);
        if (!pausedRef.current && !stoppedRef.current && spawn(item, idx, channel)) {
          indexRef.current = idx + 1;
        }
      },
      getPlayState: () => {
        if (stoppedRef.current) return "stopped";
        return pausedRef.current ? "paused" : "playing";
      },
    }),
    [controlledPaused, measure, spawn, startTimer, stopTimer],
  );

  return (
    <div ref={containerRef} className={cn("ui-danmaku-stage", className)}>
      <div
        className="ui-danmaku-layer"
        data-visible={!hidden ? "true" : "false"}
        data-paused={paused ? "true" : "false"}
      >
        {activeEntries.map((entry) => (
          <DanmakuItemNode
            key={entry.uid}
            entry={entry}
            topPx={entry.channel * (effectiveRowHeight + top) + top}
            fontSize={fontSize}
            hovered={suspendOnHover && hoveredUid === entry.uid}
            onMeasure={handleMeasureItem}
            onAnimationEnd={handleAnimationEnd}
            onMouseEnter={() => {
              if (suspendOnHover) setHoveredUid(entry.uid);
              onItemHover?.(entry.item, entry.sourceIndex);
            }}
            onMouseLeave={() => {
              if (suspendOnHover) setHoveredUid((cur) => (cur === entry.uid ? null : cur));
              onItemLeave?.(entry.item, entry.sourceIndex);
            }}
          >
            {renderItem ? renderItem(entry.item, entry.sourceIndex) : String(entry.item)}
          </DanmakuItemNode>
        ))}
      </div>
      {children}
    </div>
  );
}

export const DanmakuStage = forwardRef(DanmakuStageInner) as <T = unknown>(
  props: DanmakuStageProps<T> & { ref?: Ref<DanmakuStageHandle<T>> },
) => ReactNode;
