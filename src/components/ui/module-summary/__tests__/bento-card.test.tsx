import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { BentoCard } from "../bento-card";
import { radius, radiusInner } from "@/tokens/radius";
import type { SummaryCard } from "../types";

/**
 * FAZ 4 — Bento card migration verification.
 *
 * Migration:
 *   outer: rounded-2xl (Tailwind 16px) → --radius-container (16px) [ZERO visual delta]
 *
 * Inner radii kept by design (artistic license — documented in source):
 *   status dot, pill badges → rounded-full (chip-tier, off-scale)
 *   shortcut icon container → rounded-xl (12px; strict math gives 0)
 */

const kpiCard: SummaryCard = {
  slot: "kpi-tall",
  title: { lead: "Aktif", accent: "ilanlar" },
  deepLink: { filter: "Aktif" },
  data: { type: "kpi", bigValue: "142" },
};

describe("<BentoCard> — token-driven outer radius (FAZ 4)", () => {
  it("renders as a button", () => {
    render(<BentoCard card={kpiCard} index={0} onClick={() => {}} />);
    const btn = screen.getByRole("button", { name: /kartı/ });
    expect(btn.tagName).toBe("BUTTON");
  });

  it("applies var(--radius-container) inline (token, not hard-coded)", () => {
    render(<BentoCard card={kpiCard} index={0} onClick={() => {}} />);
    const btn = screen.getByRole("button", { name: /kartı/ });
    expect(btn.style.borderRadius).toBe("var(--radius-container)");
  });

  it("emits corner-shape declaration (Squircle equivalent)", () => {
    render(<BentoCard card={kpiCard} index={0} onClick={() => {}} />);
    const btn = screen.getByRole("button", { name: /kartı/ });
    const styleAttr = btn.getAttribute("style") ?? "";
    expect(styleAttr).toContain("corner-shape:");
    expect(styleAttr).toContain("squircle var(--corner-smoothing)");
  });

  it("carries data-squircle attribute", () => {
    render(<BentoCard card={kpiCard} index={0} onClick={() => {}} />);
    const btn = screen.getByRole("button", { name: /kartı/ });
    expect(btn.hasAttribute("data-squircle")).toBe(true);
  });

  it("rounded-2xl Tailwind class is no longer applied (migrated to token)", () => {
    render(<BentoCard card={kpiCard} index={0} onClick={() => {}} />);
    const btn = screen.getByRole("button", { name: /kartı/ });
    expect(btn.classList.contains("rounded-2xl")).toBe(false);
  });

  it("preserves slot class (visual layout unchanged)", () => {
    render(<BentoCard card={kpiCard} index={0} onClick={() => {}} />);
    const btn = screen.getByRole("button", { name: /kartı/ });
    expect(btn.classList.contains("slot-kpi-tall")).toBe(true);
  });

  it("preserves p-5 padding (concentricity context preserved)", () => {
    render(<BentoCard card={kpiCard} index={0} onClick={() => {}} />);
    const btn = screen.getByRole("button", { name: /kartı/ });
    expect(btn.classList.contains("p-5")).toBe(true);
  });
});

describe("<BentoCard> — concentricity math", () => {
  it("outer radius = radius.container = 16", () => {
    expect(radius.container).toBe(16);
  });

  it("with p-5 (20px) padding, strict concentric child radius = 0 (sharp)", () => {
    expect(radiusInner(radius.container, 20)).toBe(0);
  });

  it("rounded-xl Tailwind class on shortcut icon container is artistic license (12px ≠ 0)", () => {
    // Document: ShortcutBody intentionally uses 12px on icon, not the
    // strict-concentric 0px result. Design trade-off for icon affordance.
    const strictInner = radiusInner(radius.container, 20);
    const designedInner = 12; // bento-card.tsx ShortcutBody h-12 w-12 rounded-xl
    expect(strictInner).toBe(0);
    expect(designedInner).toBeGreaterThan(strictInner);
  });
});

describe("<BentoCard> — existing behavior preserved", () => {
  it("calls onClick when activated", () => {
    const onClick = vi.fn();
    render(<BentoCard card={kpiCard} index={0} onClick={onClick} />);
    screen.getByRole("button", { name: /kartı/ }).click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders title lead and accent", () => {
    render(<BentoCard card={kpiCard} index={0} onClick={() => {}} />);
    expect(screen.getByText("Aktif")).toBeInTheDocument();
    expect(screen.getByText("ilanlar")).toBeInTheDocument();
  });

  it("renders KPI bigValue", () => {
    render(<BentoCard card={kpiCard} index={0} onClick={() => {}} />);
    expect(screen.getByText("142")).toBeInTheDocument();
  });

  it("aria-label is descriptive", () => {
    render(<BentoCard card={kpiCard} index={0} onClick={() => {}} />);
    expect(
      screen.getByRole("button", { name: /Aktif ilanlar kartı/ }),
    ).toBeInTheDocument();
  });
});
