import { describe, it, expect } from 'vitest';
import { squircleStyle } from '../squircle-style';

describe('squircleStyle — shared inline-style emitter', () => {
  it('emits border-radius via the requested token', () => {
    const s = squircleStyle('container');
    expect(s.borderRadius).toBe('var(--radius-container)');
  });

  it('emits corner-shape declaration with default smoothing', () => {
    const s = squircleStyle('surface') as Record<string, string>;
    expect(s.cornerShape).toBe('squircle var(--corner-smoothing)');
  });

  it('emits -webkit-corner-shape (legacy WebKit)', () => {
    const s = squircleStyle('surface') as Record<string, string>;
    expect(s.WebkitCornerShape).toBe('squircle var(--corner-smoothing)');
  });

  it('explicit smoothing serializes', () => {
    const s = squircleStyle('container', 0.4) as Record<string, string>;
    expect(s.cornerShape).toBe('squircle 0.4');
    expect(s.WebkitCornerShape).toBe('squircle 0.4');
  });

  it('all 5 tokens supported', () => {
    const tokens = ['shell', 'surface', 'container', 'control', 'chip'] as const;
    for (const t of tokens) {
      expect(squircleStyle(t).borderRadius).toBe(`var(--radius-${t})`);
    }
  });
});
