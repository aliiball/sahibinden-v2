"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

interface GlassEffectProps {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  href?: string;
  target?: string;
  /** false ise iç cam dekorasyon katmanları (backdrop blur, tint, highlight) render edilmez. */
  decorations?: boolean;
}

export interface DockIcon {
  src?: string;
  alt: string;
  icon?: React.ReactNode;
  label?: string;
  onClick?: () => void;
  active?: boolean;
}

const GlassEffect: React.FC<GlassEffectProps> = ({
  children,
  className = "",
  style = {},
  href,
  target = "_blank",
  decorations = true,
}) => {
  const glassStyle: React.CSSProperties = {
    boxShadow: "var(--glass-shadow)",
    color: "var(--glass-text)",
    transitionTimingFunction: "cubic-bezier(0.175, 0.885, 0.32, 2.2)",
    ...style,
  };

  const content = (
    <div
      className={`relative flex font-semibold cursor-pointer transition-all duration-700 ${className}`}
      style={glassStyle}
    >
      {decorations && (
        <div className="absolute inset-0 rounded-[inherit] overflow-hidden pointer-events-none">
          {/* Backdrop blur — universal support with -webkit- prefix.
              SVG filter url() removed — fails silently on iOS Safari,
              older WebKit, and some Android Chrome versions. */}
          <div
            className="absolute inset-0 z-0"
            style={{
              backdropFilter: "blur(14px) saturate(180%)",
              WebkitBackdropFilter: "blur(14px) saturate(180%)",
              isolation: "isolate",
            }}
          />
          <div
            className="absolute inset-0 z-10"
            style={{ background: "var(--glass-tint)" }}
          />
          {/* Symmetric edge highlights — top + bottom uniform */}
          <div
            className="absolute inset-0 z-20"
            style={{
              boxShadow: [
                "inset 0 1px 0 var(--glass-edge-top, var(--glass-highlight))",
                "inset 0 -1px 0 var(--glass-edge-top, var(--glass-highlight))",
                "inset 0 0 0 0.5px var(--glass-border, rgba(255,255,255,0.1))",
              ].join(", "),
            }}
          />
        </div>
      )}

      <div className="relative z-30 flex-1 min-w-0">{children}</div>
    </div>
  );

  return href ? (
    <a href={href} target={target} rel="noopener noreferrer" className="block">
      {content}
    </a>
  ) : (
    content
  );
};

const DOCK_BASE_ICON_SIZE = 38;
const DOCK_BASE_SPACING = 6;
const DOCK_MIN_SCALE = 1.0;
const DOCK_MAX_SCALE = 1.5;
const DOCK_EFFECT_WIDTH = 180;

const calcInitialDockPositions = (count: number): number[] => {
  let x = 0;
  const out: number[] = [];
  for (let i = 0; i < count; i++) {
    const c = x + DOCK_BASE_ICON_SIZE / 2;
    x += DOCK_BASE_ICON_SIZE + DOCK_BASE_SPACING;
    out.push(c);
  }
  return out;
};

export const GlassDock: React.FC<{
  icons: DockIcon[];
  href?: string;
  decorations?: boolean;
}> = ({ icons, href, decorations = true }) => {
  const dockRef = useRef<HTMLDivElement>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);
  const lastMouseMoveTime = useRef<number>(0);

  const [mouseX, setMouseX] = useState<number | null>(null);
  const [scales, setScales] = useState<number[]>(() =>
    icons.map(() => DOCK_MIN_SCALE)
  );
  const [positions, setPositions] = useState<number[]>(() =>
    calcInitialDockPositions(icons.length)
  );

  const calcTargetScales = useCallback(
    (mx: number | null): number[] => {
      const count = icons.length;
      if (mx === null)
        return Array.from({ length: count }, () => DOCK_MIN_SCALE);
      return Array.from({ length: count }, (_, index) => {
        const center =
          index * (DOCK_BASE_ICON_SIZE + DOCK_BASE_SPACING) +
          DOCK_BASE_ICON_SIZE / 2;
        const minX = mx - DOCK_EFFECT_WIDTH / 2;
        const maxX = mx + DOCK_EFFECT_WIDTH / 2;
        if (center < minX || center > maxX) return DOCK_MIN_SCALE;
        const theta = ((center - minX) / DOCK_EFFECT_WIDTH) * 2 * Math.PI;
        const capped = Math.min(Math.max(theta, 0), 2 * Math.PI);
        const f = (1 - Math.cos(capped)) / 2;
        return DOCK_MIN_SCALE + f * (DOCK_MAX_SCALE - DOCK_MIN_SCALE);
      });
    },
    [icons.length]
  );

  const calcTargetPositions = useCallback((targetScales: number[]) => {
    let x = 0;
    return targetScales.map((s) => {
      const w = DOCK_BASE_ICON_SIZE * s;
      const c = x + w / 2;
      x += w + DOCK_BASE_SPACING;
      return c;
    });
  }, []);

  const animate = useCallback(() => {
    const targetScales = calcTargetScales(mouseX);
    const targetPositions = calcTargetPositions(targetScales);
    const lerp = mouseX !== null ? 0.2 : 0.12;

    setScales((prev) =>
      prev.length === targetScales.length
        ? prev.map((s, i) => s + (targetScales[i] - s) * lerp)
        : targetScales
    );
    setPositions((prev) =>
      prev.length === targetPositions.length
        ? prev.map((p, i) => p + (targetPositions[i] - p) * lerp)
        : targetPositions
    );

    const scalesNeed = scales.some(
      (s, i) => Math.abs(s - (targetScales[i] ?? DOCK_MIN_SCALE)) > 0.002
    );
    const positionsNeed = positions.some(
      (p, i) => Math.abs(p - (targetPositions[i] ?? 0)) > 0.1
    );

    if (scalesNeed || positionsNeed || mouseX !== null) {
      animationFrameRef.current = requestAnimationFrame(animate);
    }
  }, [mouseX, calcTargetScales, calcTargetPositions, scales, positions]);

  useEffect(() => {
    if (animationFrameRef.current) {
      cancelAnimationFrame(animationFrameRef.current);
    }
    animationFrameRef.current = requestAnimationFrame(animate);
    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
    };
  }, [animate]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const now = performance.now();
    if (now - lastMouseMoveTime.current < 16) return;
    lastMouseMoveTime.current = now;
    if (dockRef.current) {
      const rect = dockRef.current.getBoundingClientRect();
      setMouseX(e.clientX - rect.left);
    }
  }, []);

  const handleMouseLeave = useCallback(() => setMouseX(null), []);

  const contentWidth =
    positions.length > 0
      ? Math.max(
          ...positions.map(
            (p, i) =>
              p + (DOCK_BASE_ICON_SIZE * (scales[i] ?? DOCK_MIN_SCALE)) / 2
          )
        )
      : icons.length * (DOCK_BASE_ICON_SIZE + DOCK_BASE_SPACING) -
        DOCK_BASE_SPACING;

  const trackHeight = DOCK_BASE_ICON_SIZE;

  const activeIdx = useMemo(
    () => icons.findIndex((i) => i.active),
    [icons]
  );

  // Mouse dock üzerindeyse en yakın merkeze sahip item'ı seç.
  // Item'ların DOM bbox'ı sabit (38px) ama görsel olarak scale ile büyür —
  // boşluklara denk gelen mouse hareketleri için pointer-based detection.
  const pointerHoveredIdx = useMemo(() => {
    if (mouseX === null || positions.length === 0) return null;
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < positions.length; i++) {
      const d = Math.abs(positions[i] - mouseX);
      if (d < bestDist) {
        bestDist = d;
        best = i;
      }
    }
    return best;
  }, [mouseX, positions]);

  const targetIdx = pointerHoveredIdx ?? activeIdx;
  const indicatorScale = scales[targetIdx] ?? DOCK_MIN_SCALE;
  const indicatorPosition = positions[targetIdx] ?? 0;

  return (
    <GlassEffect
      href={href}
      className="rounded-full px-2 py-1.5"
      style={{ overflow: "visible" }}
      decorations={decorations}
    >
      <div
        ref={dockRef}
        className="relative"
        style={{
          width: `${contentWidth}px`,
          height: `${trackHeight}px`,
        }}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
      >
        {targetIdx >= 0 && (
          <div
            aria-hidden="true"
            className="absolute pointer-events-none rounded-full overflow-hidden"
            style={{
              left: `${indicatorPosition - DOCK_BASE_ICON_SIZE / 2}px`,
              bottom: 0,
              width: `${DOCK_BASE_ICON_SIZE}px`,
              height: `${DOCK_BASE_ICON_SIZE}px`,
              transform: `scale(${indicatorScale})`,
              transformOrigin: "50% 100%",
              zIndex: 0,
              backdropFilter: "blur(24px) saturate(200%)",
              WebkitBackdropFilter: "blur(24px) saturate(200%)",
              background: "var(--glass-tint-strong)",
              boxShadow: [
                "inset 0 1px 0 var(--glass-highlight)",
                "inset 0 -1px 0 var(--glass-edge-bottom)",
                "inset 0 0 0 0.5px var(--glass-border-strong)",
                "0 4px 12px -2px rgba(0, 0, 0, 0.18)",
              ].join(", "),
            }}
          />
        )}
        {icons.map((icon, index) => {
          const scale = scales[index] ?? DOCK_MIN_SCALE;
          const position = positions[index] ?? 0;

          const tile = icon.icon ? (
            <div
              role={icon.onClick ? "button" : undefined}
              aria-label={icon.alt}
              className="w-full h-full flex items-center justify-center rounded-full"
            >
              {icon.icon}
            </div>
          ) : (
            <img
              src={icon.src}
              alt={icon.alt}
              className="w-full h-full object-contain"
              draggable={false}
            />
          );

          const labelText = icon.label ?? icon.alt;
          const isHovered = pointerHoveredIdx === index;

          return (
            <div
              key={icon.alt ?? icon.label}
              onClick={icon.onClick}
              className="absolute cursor-pointer"
              style={{
                left: `${position - DOCK_BASE_ICON_SIZE / 2}px`,
                bottom: 0,
                width: `${DOCK_BASE_ICON_SIZE}px`,
                height: `${DOCK_BASE_ICON_SIZE}px`,
                transform: `scale(${scale})`,
                transformOrigin: "50% 100%",
                zIndex: Math.round(scale * 10),
              }}
            >
              {isHovered && (
                <span
                  role="tooltip"
                  className="pointer-events-none absolute left-1/2 bottom-full mb-2 -translate-x-1/2 whitespace-nowrap rounded-full border border-border/60 bg-background/90 px-2.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.18em] text-foreground shadow-md backdrop-blur-md"
                >
                  {labelText}
                </span>
              )}
              {tile}
            </div>
          );
        })}
      </div>
    </GlassEffect>
  );
};

const VERTICAL_ITEM_SIZE = 40;
const VERTICAL_ITEM_GAP = 6;

export const GlassDockVertical: React.FC<{
  icons: DockIcon[];
  onIconClick?: () => void;
}> = ({ icons, onIconClick }) => {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const activeIdx = useMemo(
    () => icons.findIndex((i) => i.active),
    [icons]
  );
  const targetIdx = hoveredIdx ?? activeIdx;

  return (
    <GlassEffect
      className="rounded-full px-1.5 py-2"
      style={{ overflow: "visible" }}
    >
      <div
        className="relative flex flex-col items-center gap-1.5"
        onMouseLeave={() => setHoveredIdx(null)}
      >
        {targetIdx >= 0 && (
          <div
            aria-hidden="true"
            className="absolute left-1/2 pointer-events-none rounded-full bg-stone-900/15 dark:bg-stone-100/15 ring-1 ring-stone-900/20 dark:ring-stone-100/20 shadow-inner transition-transform duration-[280ms] ease-[cubic-bezier(0.32,0.72,0,1)]"
            style={{
              top: 0,
              width: `${VERTICAL_ITEM_SIZE}px`,
              height: `${VERTICAL_ITEM_SIZE}px`,
              transform: `translate(-50%, ${targetIdx * (VERTICAL_ITEM_SIZE + VERTICAL_ITEM_GAP)}px)`,
              zIndex: 0,
            }}
          />
        )}
        {icons.map((icon, idx) => {
          const tile = icon.icon ? (
            <div className="flex h-full w-full items-center justify-center rounded-full">
              {icon.icon}
            </div>
          ) : (
            <img
              src={icon.src}
              alt={icon.alt}
              className="w-full h-full object-contain"
              draggable={false}
            />
          );

          return (
            <button
              key={icon.alt ?? icon.label}
              type="button"
              aria-label={icon.alt}
              onClick={() => {
                icon.onClick?.();
                onIconClick?.();
              }}
              onMouseEnter={() => setHoveredIdx(idx)}
              className="relative z-[1] h-10 w-10 cursor-pointer transition-transform active:scale-95"
            >
              {tile}
            </button>
          );
        })}
      </div>
    </GlassEffect>
  );
};

export const GlassFilter: React.FC = () => (
  <svg style={{ display: "none" }}>
    <filter
      id="glass-distortion"
      x="0%"
      y="0%"
      width="100%"
      height="100%"
      filterUnits="objectBoundingBox"
    >
      <feTurbulence
        type="fractalNoise"
        baseFrequency="0.001 0.005"
        numOctaves="1"
        seed="17"
        result="turbulence"
      />
      <feComponentTransfer in="turbulence" result="mapped">
        <feFuncR type="gamma" amplitude="1" exponent="10" offset="0.5" />
        <feFuncG type="gamma" amplitude="0" exponent="1" offset="0" />
        <feFuncB type="gamma" amplitude="0" exponent="1" offset="0.5" />
      </feComponentTransfer>
      <feGaussianBlur in="turbulence" stdDeviation="3" result="softMap" />
      <feSpecularLighting
        in="softMap"
        surfaceScale="5"
        specularConstant="1"
        specularExponent="100"
        lightingColor="white"
        result="specLight"
      >
        <fePointLight x="-200" y="-200" z="300" />
      </feSpecularLighting>
      <feComposite
        in="specLight"
        operator="arithmetic"
        k1="0"
        k2="1"
        k3="1"
        k4="0"
        result="litImage"
      />
      <feDisplacementMap
        in="SourceGraphic"
        in2="softMap"
        scale="60"
        xChannelSelector="R"
        yChannelSelector="G"
      />
    </filter>
  </svg>
);
