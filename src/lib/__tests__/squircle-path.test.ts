import { describe, it, expect } from 'vitest';
import { squirclePath, squircleClipPath } from '../squircle-path';

describe('squirclePath — SVG path generator', () => {
  describe('output shape', () => {
    it('returns a non-empty string', () => {
      const d = squirclePath(200, 100, 16, 0.6);
      expect(typeof d).toBe('string');
      expect(d.length).toBeGreaterThan(0);
    });

    it('starts with a Move command (M)', () => {
      const d = squirclePath(200, 100, 16, 0.6);
      expect(d.trim().startsWith('M')).toBe(true);
    });

    it('ends with a Close command (Z)', () => {
      const d = squirclePath(200, 100, 16, 0.6);
      expect(d.trim().endsWith('Z')).toBe(true);
    });

    it('contains 4 cubic-bezier segments (one per corner)', () => {
      const d = squirclePath(200, 100, 16, 0.6);
      const cubicMatches = d.match(/C/g);
      expect(cubicMatches).not.toBeNull();
      expect(cubicMatches?.length).toBe(4);
    });

    it('contains no NaN or undefined coordinates', () => {
      const d = squirclePath(200, 100, 16, 0.6);
      expect(d).not.toContain('NaN');
      expect(d).not.toContain('undefined');
      expect(d).not.toContain('null');
    });
  });

  describe('degenerate cases', () => {
    it('radius 0 returns plain rectangle path', () => {
      const d = squirclePath(200, 100, 0, 0.6);
      expect(d).toBe('M 0 0 L 200 0 L 200 100 L 0 100 Z');
    });

    it('negative radius treated as 0 (rectangle)', () => {
      const d = squirclePath(200, 100, -5, 0.6);
      expect(d).toContain('M 0 0');
      expect(d).toContain('L 200 0');
    });

    it('radius equal to half height still generates path (no crash)', () => {
      const d = squirclePath(200, 100, 50, 0.6);
      expect(d).toBeTruthy();
      expect(d).toContain('C');
    });
  });

  describe('clamping', () => {
    it('radius larger than half of smaller dim is clamped', () => {
      // 100×50 element with r=80 should clamp to 25 (half of 50)
      const dClamped = squirclePath(100, 50, 80, 0);
      const dExact = squirclePath(100, 50, 25, 0);
      // Both should produce equivalent paths after clamp
      expect(dClamped).toBe(dExact);
    });

    it('smoothing < 0 clamped to 0', () => {
      const dNegative = squirclePath(200, 100, 16, -0.5);
      const dZero = squirclePath(200, 100, 16, 0);
      expect(dNegative).toBe(dZero);
    });

    it('smoothing > 1 clamped to 1', () => {
      const dHuge = squirclePath(200, 100, 16, 5);
      const dOne = squirclePath(200, 100, 16, 1);
      expect(dHuge).toBe(dOne);
    });
  });

  describe('parameter variation produces different output', () => {
    it('different radii produce different paths', () => {
      const d1 = squirclePath(200, 100, 8, 0.6);
      const d2 = squirclePath(200, 100, 24, 0.6);
      expect(d1).not.toBe(d2);
    });

    it('different smoothing produces different paths (when r > 0)', () => {
      const d1 = squirclePath(200, 100, 16, 0);
      const d2 = squirclePath(200, 100, 16, 1);
      expect(d1).not.toBe(d2);
    });

    it('different dimensions produce different paths', () => {
      const d1 = squirclePath(200, 100, 16, 0.6);
      const d2 = squirclePath(100, 200, 16, 0.6);
      expect(d1).not.toBe(d2);
    });
  });

  describe('determinism', () => {
    it('identical inputs produce identical output', () => {
      const a = squirclePath(200, 100, 16, 0.6);
      const b = squirclePath(200, 100, 16, 0.6);
      expect(a).toBe(b);
    });
  });
});

describe('squircleClipPath — CSS clip-path wrapper', () => {
  it('wraps path data in path("...") syntax', () => {
    const value = squircleClipPath(100, 100, 16, 0.6);
    expect(value.startsWith('path("')).toBe(true);
    expect(value.endsWith('")')).toBe(true);
  });

  it('contains the same path data as squirclePath', () => {
    const path = squirclePath(100, 100, 16, 0.6);
    const clip = squircleClipPath(100, 100, 16, 0.6);
    expect(clip).toBe(`path("${path}")`);
  });
});
