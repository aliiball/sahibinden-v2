import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { GlassButton } from '../glass-button';
import { radius } from '@/tokens/radius';

/**
 * FAZ 4 — GlassButton primitive migration verification.
 *
 * Migration:
 *   wrapper: rounded-full Tailwind → var(--radius-chip) inline
 *   shadow:  rounded-full Tailwind → var(--radius-chip) inline
 *   inner button: untouched (CSS .glass-button class handles 9999px)
 *
 * Visual delta: 0 px (9999 = 9999, chip-tier value-preserving).
 */

describe('<GlassButton> — token-driven chip radius (FAZ 4)', () => {
  it('renders a button with content', () => {
    render(<GlassButton>Click me</GlassButton>);
    expect(screen.getByRole('button', { name: /Click me/ })).toBeInTheDocument();
  });

  it('wrapper applies var(--radius-chip) inline (token, not hard-coded)', () => {
    const { container } = render(<GlassButton>x</GlassButton>);
    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper.style.borderRadius).toBe('var(--radius-chip)');
  });

  it('wrapper emits corner-shape declaration', () => {
    const { container } = render(<GlassButton>x</GlassButton>);
    const wrapper = container.firstElementChild as HTMLElement;
    const styleAttr = wrapper.getAttribute('style') ?? '';
    expect(styleAttr).toContain('corner-shape:');
    expect(styleAttr).toContain('squircle var(--corner-smoothing)');
  });

  it('wrapper carries data-squircle attribute', () => {
    const { container } = render(<GlassButton>x</GlassButton>);
    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper.hasAttribute('data-squircle')).toBe(true);
  });

  it('wrapper no longer has rounded-full Tailwind class', () => {
    const { container } = render(<GlassButton>x</GlassButton>);
    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper.classList.contains('rounded-full')).toBe(false);
  });

  it('wrapper preserves glass-button-wrap class (visual styling)', () => {
    const { container } = render(<GlassButton>x</GlassButton>);
    const wrapper = container.firstElementChild as HTMLElement;
    expect(wrapper.classList.contains('glass-button-wrap')).toBe(true);
  });

  it('shadow div applies var(--radius-chip) inline', () => {
    const { container } = render(<GlassButton>x</GlassButton>);
    const wrapper = container.firstElementChild as HTMLElement;
    const shadow = wrapper.querySelector('.glass-button-shadow') as HTMLElement;
    expect(shadow).toBeTruthy();
    expect(shadow.style.borderRadius).toBe('var(--radius-chip)');
    expect(shadow.hasAttribute('data-squircle')).toBe(true);
    expect(shadow.classList.contains('rounded-full')).toBe(false);
  });

  it('inner button preserves glass-button class (CSS-driven legacy radius)', () => {
    render(<GlassButton>x</GlassButton>);
    const btn = screen.getByRole('button');
    // Inner button still uses the .glass-button CSS class which has
    // border-radius: 9999px (legacy hardcoded). Per anayasa "ezme" rule,
    // CSS is left untouched in this migration.
    expect(btn.classList.contains('glass-button')).toBe(true);
  });
});

describe('<GlassButton> — chip token math', () => {
  it('chip token resolves to 9999 (full pill)', () => {
    expect(radius.chip).toBe(9999);
  });
});

describe('<GlassButton> — existing behavior preserved', () => {
  it('forwards onClick to inner button', () => {
    const onClick = vi.fn();
    render(<GlassButton onClick={onClick}>Hi</GlassButton>);
    screen.getByRole('button').click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('forwards ref to inner button', () => {
    const ref = { current: null as HTMLButtonElement | null };
    render(<GlassButton ref={ref}>x</GlassButton>);
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
  });

  it('size variant applies size-specific classes', () => {
    render(<GlassButton size="icon">x</GlassButton>);
    const btn = screen.getByRole('button');
    expect(btn.classList.contains('h-10')).toBe(true);
    expect(btn.classList.contains('w-10')).toBe(true);
  });

  it('forwards aria-label', () => {
    render(<GlassButton aria-label="Yapay zeka">x</GlassButton>);
    expect(screen.getByLabelText('Yapay zeka')).toBeInTheDocument();
  });

  it('shadow div has aria-hidden', () => {
    const { container } = render(<GlassButton>x</GlassButton>);
    const shadow = container.querySelector('.glass-button-shadow');
    expect(shadow?.getAttribute('aria-hidden')).toBe('true');
  });
});
