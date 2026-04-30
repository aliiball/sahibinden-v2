import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Dialog } from '../dialog';
import { radius, radiusInner } from '@/tokens/radius';

/**
 * FAZ 4 — Dialog primitive migration verification.
 *
 * Migration:
 *   panel: rounded-lg-2xl (legacy --lg-r-2xl = 24px) → --radius-surface (24px)
 *   close: rounded-lg-md  (legacy --lg-r-md  = 10px) → --radius-control (8px)
 *
 * Concentricity proof:
 *   radiusInner(--radius-surface, px-4 = 16px) = 8 = --radius-control ✓
 */

const renderOpen = (extra?: Partial<React.ComponentProps<typeof Dialog>>) =>
  render(
    <Dialog open onClose={() => {}} title="Test title" {...extra}>
      content
    </Dialog>,
  );

describe('<Dialog> — token-driven radius (FAZ 4)', () => {
  it('panel renders when open', () => {
    renderOpen();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  it('panel applies var(--radius-surface) inline (token, not hard-coded)', () => {
    renderOpen();
    const panel = screen.getByRole('dialog');
    expect(panel.style.borderRadius).toBe('var(--radius-surface)');
  });

  it('panel emits corner-shape declaration (Squircle equivalent)', () => {
    renderOpen();
    const panel = screen.getByRole('dialog');
    const styleAttr = panel.getAttribute('style') ?? '';
    expect(styleAttr).toContain('corner-shape:');
    expect(styleAttr).toContain('squircle var(--corner-smoothing)');
  });

  it('panel carries data-squircle attribute (Squircle equivalent contract)', () => {
    renderOpen();
    const panel = screen.getByRole('dialog');
    expect(panel.hasAttribute('data-squircle')).toBe(true);
  });

  it('panel preserves lg-surface class (visual styling intact)', () => {
    renderOpen();
    const panel = screen.getByRole('dialog');
    expect(panel.classList.contains('lg-surface')).toBe(true);
  });

  it('panel preserves overflow-hidden + sizing classes', () => {
    renderOpen();
    const panel = screen.getByRole('dialog');
    expect(panel.classList.contains('overflow-hidden')).toBe(true);
    expect(panel.classList.contains('max-w-md')).toBe(true);
  });
});

describe('<Dialog> — close button (control-tier concentric child)', () => {
  it('close button applies var(--radius-control) inline', () => {
    renderOpen();
    const closeBtn = screen.getByLabelText('Kapat');
    expect(closeBtn.style.borderRadius).toBe('var(--radius-control)');
  });

  it('close button emits corner-shape declaration', () => {
    renderOpen();
    const closeBtn = screen.getByLabelText('Kapat');
    const styleAttr = closeBtn.getAttribute('style') ?? '';
    expect(styleAttr).toContain('corner-shape:');
  });

  it('close button preserves lg-tile class', () => {
    renderOpen();
    const closeBtn = screen.getByLabelText('Kapat');
    expect(closeBtn.classList.contains('lg-tile')).toBe(true);
  });

  it('close button calls onClose when clicked', () => {
    const onClose = vi.fn();
    render(
      <Dialog open onClose={onClose} title="t">
        c
      </Dialog>,
    );
    screen.getByLabelText('Kapat').click();
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('<Dialog> — concentricity math', () => {
  it('panel surface radius = 24', () => {
    expect(radius.surface).toBe(24);
  });

  it('close button is concentric with panel: radiusInner(24, 16) = 8 = control', () => {
    // px-4 = 1rem = 16px is the panel header padding where close button sits
    const innerCtl = radiusInner(radius.surface, 16);
    expect(innerCtl).toBe(8);
    expect(innerCtl).toBe(radius.control);
  });

  it('hypothetical p-3 (12px) header would yield innerR=12 (between control & container)', () => {
    expect(radiusInner(radius.surface, 12)).toBe(12);
  });
});

describe('<Dialog> — existing behavior preserved', () => {
  it('does not render anything when open=false', () => {
    render(
      <Dialog open={false} onClose={() => {}} title="t">
        c
      </Dialog>,
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('renders title and description', () => {
    render(
      <Dialog open onClose={() => {}} title="My Title" description="My description">
        c
      </Dialog>,
    );
    expect(screen.getByText('My Title')).toBeInTheDocument();
    expect(screen.getByText('My description')).toBeInTheDocument();
  });

  it('renders footer when provided', () => {
    render(
      <Dialog open onClose={() => {}} title="t" footer={<span>my-footer</span>}>
        c
      </Dialog>,
    );
    expect(screen.getByText('my-footer')).toBeInTheDocument();
  });

  it('aria-modal="true" on the panel', () => {
    renderOpen();
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
  });
});
