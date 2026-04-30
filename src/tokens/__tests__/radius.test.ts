import { describe, it, expect } from 'vitest';
import {
  RADIUS_ROOT,
  CORNER_SMOOTHING,
  radius,
  radiusVar,
  radiusInner,
  type RadiusToken,
} from '../radius';

describe('radius tokens — value correctness', () => {
  it('RADIUS_ROOT is 32px (Apple device-edge approximation)', () => {
    expect(RADIUS_ROOT).toBe(32);
  });

  it('CORNER_SMOOTHING is 0.6 (iOS squircle approximation)', () => {
    expect(CORNER_SMOOTHING).toBe(0.6);
  });

  it('radius.shell equals RADIUS_ROOT × 1.0', () => {
    expect(radius.shell).toBe(RADIUS_ROOT);
    expect(radius.shell).toBe(32);
  });

  it('radius.surface equals RADIUS_ROOT × 0.75', () => {
    expect(radius.surface).toBe(RADIUS_ROOT * 0.75);
    expect(radius.surface).toBe(24);
  });

  it('radius.container equals RADIUS_ROOT × 0.5', () => {
    expect(radius.container).toBe(RADIUS_ROOT * 0.5);
    expect(radius.container).toBe(16);
  });

  it('radius.control equals RADIUS_ROOT × 0.25', () => {
    expect(radius.control).toBe(RADIUS_ROOT * 0.25);
    expect(radius.control).toBe(8);
  });

  it('radius.chip is full pill (off-scale special)', () => {
    expect(radius.chip).toBe(9999);
  });

  it('descending series invariant: shell > surface > container > control', () => {
    expect(radius.shell).toBeGreaterThan(radius.surface);
    expect(radius.surface).toBeGreaterThan(radius.container);
    expect(radius.container).toBeGreaterThan(radius.control);
    expect(radius.control).toBeGreaterThan(0);
  });
});

describe('radiusVar — CSS custom property mapping', () => {
  it('every token has a corresponding CSS var reference', () => {
    const expectedKeys: ReadonlyArray<RadiusToken> = [
      'shell',
      'surface',
      'container',
      'control',
      'chip',
    ];
    for (const k of expectedKeys) {
      expect(radiusVar[k]).toBe(`var(--radius-${k})`);
    }
  });

  it('keys of radiusVar match keys of radius (1:1 token coverage)', () => {
    const radiusKeys = Object.keys(radius).sort();
    const radiusVarKeys = Object.keys(radiusVar).sort();
    expect(radiusVarKeys).toEqual(radiusKeys);
  });
});

describe('radiusInner — concentricity helper', () => {
  it('basic concentric: outer=16, padding=8 → 8 (matches Apple HIG)', () => {
    expect(radiusInner(16, 8)).toBe(8);
  });

  it('concentric with token values: container - control padding', () => {
    expect(radiusInner(radius.container, radius.control)).toBe(8);
  });

  it('zero padding returns outer unchanged', () => {
    expect(radiusInner(16, 0)).toBe(16);
    expect(radiusInner(32, 0)).toBe(32);
  });

  it('padding equal to outer → 0 (boundary)', () => {
    expect(radiusInner(16, 16)).toBe(0);
  });

  it('padding greater than outer → 0 (clamped, never negative)', () => {
    expect(radiusInner(16, 20)).toBe(0);
    expect(radiusInner(8, 999)).toBe(0);
  });

  it('zero outer returns 0 regardless of padding', () => {
    expect(radiusInner(0, 0)).toBe(0);
    expect(radiusInner(0, 8)).toBe(0);
  });

  it('negative outer is clamped to 0', () => {
    expect(radiusInner(-5, 0)).toBe(0);
    expect(radiusInner(-10, 5)).toBe(0);
  });

  it('non-integer arithmetic preserves precision', () => {
    expect(radiusInner(16.5, 4.25)).toBe(12.25);
  });

  it('chained concentric calculation (parent → child → grandchild)', () => {
    const parent = radius.surface; // 24
    const child = radiusInner(parent, 8); // 16
    const grandchild = radiusInner(child, 4); // 12
    expect(child).toBe(16);
    expect(grandchild).toBe(12);
  });
});
