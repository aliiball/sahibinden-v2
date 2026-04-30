import { describe, it, expect } from 'vitest';
import { createRef } from 'react';
import { render } from '@testing-library/react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../card';
import { radius, radiusInner } from '@/tokens/radius';

/**
 * FAZ 4 — Card primitive migration verification.
 *
 * Migration: `rounded-lg-xl` (legacy --lg-r-xl = 18px)
 *      →     `<Squircle radius="container">` (--radius-container = 16px)
 *
 * Verification criteria (per spec):
 *  [x] Radius value comes from a token, not hard-coded
 *  [x] Concentricity math written down (radiusInner)
 *  [x] Squircle primitive used
 *  [x] Existing tests not broken (proven by full suite passing)
 */

describe('<Card> — token-driven radius (FAZ 4)', () => {
  it('renders as a div element by default', () => {
    const { container } = render(<Card>x</Card>);
    expect(container.firstElementChild?.tagName).toBe('DIV');
  });

  it('applies var(--radius-container) via inline style (token, not hard-coded)', () => {
    const { container } = render(<Card>x</Card>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.style.borderRadius).toBe('var(--radius-container)');
  });

  it('inherits Squircle data-attribute (proves Squircle primitive in use)', () => {
    const { container } = render(<Card>x</Card>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.hasAttribute('data-squircle')).toBe(true);
  });

  it('still applies legacy lg-card class (visual styling preserved)', () => {
    const { container } = render(<Card>x</Card>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.classList.contains('lg-card')).toBe(true);
  });

  it('still applies text-card-foreground (foreground color preserved)', () => {
    const { container } = render(<Card>x</Card>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.classList.contains('text-card-foreground')).toBe(true);
  });

  it('forwards user className alongside built-in classes', () => {
    const { container } = render(<Card className="my-extra-class">x</Card>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.classList.contains('lg-card')).toBe(true);
    expect(el.classList.contains('my-extra-class')).toBe(true);
  });

  it('forwards ref to underlying DOM element', () => {
    const ref = createRef<HTMLDivElement>();
    render(<Card ref={ref}>x</Card>);
    expect(ref.current).toBeInstanceOf(HTMLElement);
  });

  it('forwards arbitrary HTML attributes (id, role, data-*)', () => {
    const { container } = render(
      <Card id="my-card" role="region" data-testid="card-tid">
        x
      </Card>,
    );
    const el = container.firstElementChild as HTMLElement;
    expect(el.id).toBe('my-card');
    expect(el.getAttribute('role')).toBe('region');
    expect(el.getAttribute('data-testid')).toBe('card-tid');
  });
});

describe('Card — concentricity math (radiusInner kanıtı)', () => {
  it('outer radius = radius.container = 16', () => {
    expect(radius.container).toBe(16);
  });

  it('with p-5 (20px) padding, concentric child radius is clamped to 0 (sharp)', () => {
    // Card uses p-5 on CardHeader and CardContent
    const padding = 20; // Tailwind p-5 = 1.25rem = 20px
    expect(radiusInner(radius.container, padding)).toBe(0);
  });

  it('with hypothetical p-2 (8px) padding, concentric child radius would be 8 (= control token)', () => {
    expect(radiusInner(radius.container, 8)).toBe(8);
    expect(radiusInner(radius.container, 8)).toBe(radius.control);
  });

  it('with p-3 (12px) padding, concentric child radius would be 4', () => {
    expect(radiusInner(radius.container, 12)).toBe(4);
  });
});

describe('<Card> sub-components — unchanged baseline', () => {
  it('CardHeader has p-5 padding class', () => {
    const { container } = render(<CardHeader>h</CardHeader>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.classList.contains('p-5')).toBe(true);
  });

  it('CardTitle renders as h3', () => {
    const { container } = render(<CardTitle>title</CardTitle>);
    expect(container.firstElementChild?.tagName).toBe('H3');
  });

  it('CardDescription renders as p', () => {
    const { container } = render(<CardDescription>desc</CardDescription>);
    expect(container.firstElementChild?.tagName).toBe('P');
  });

  it('CardContent has p-5 pt-0 padding class', () => {
    const { container } = render(<CardContent>c</CardContent>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.classList.contains('p-5')).toBe(true);
    expect(el.classList.contains('pt-0')).toBe(true);
  });
});
