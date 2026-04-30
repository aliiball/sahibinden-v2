import { describe, it, expect, vi, beforeAll } from 'vitest';
import { createRef } from 'react';
import { render } from '@testing-library/react';
import { Squircle } from '../squircle';

// jsdom does not implement ResizeObserver. Provide a stub so `precise` mode
// does not crash; we don't test size-driven clip-path application here.
beforeAll(() => {
  if (typeof globalThis.ResizeObserver === 'undefined') {
    globalThis.ResizeObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
});

describe('<Squircle> — render', () => {
  it('renders a div by default', () => {
    const { container } = render(<Squircle>content</Squircle>);
    const el = container.firstElementChild;
    expect(el?.tagName).toBe('DIV');
  });

  it('renders children', () => {
    const { getByText } = render(<Squircle>hello</Squircle>);
    expect(getByText('hello')).toBeInTheDocument();
  });

  it('applies data-squircle attribute (for selectors)', () => {
    const { container } = render(<Squircle>x</Squircle>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.hasAttribute('data-squircle')).toBe(true);
  });
});

describe('<Squircle> — polymorphic `as` prop', () => {
  it('renders as button when as="button"', () => {
    const { container } = render(<Squircle as="button">x</Squircle>);
    expect(container.firstElementChild?.tagName).toBe('BUTTON');
  });

  it('renders as section when as="section"', () => {
    const { container } = render(<Squircle as="section">x</Squircle>);
    expect(container.firstElementChild?.tagName).toBe('SECTION');
  });

  it('renders as anchor when as="a"', () => {
    const { container } = render(<Squircle as="a">x</Squircle>);
    expect(container.firstElementChild?.tagName).toBe('A');
  });
});

describe('<Squircle> — radius resolution', () => {
  it('default radius resolves to var(--radius-container)', () => {
    const { container } = render(<Squircle>x</Squircle>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.style.borderRadius).toBe('var(--radius-container)');
  });

  it('numeric radius resolves to "<n>px"', () => {
    const { container } = render(<Squircle radius={20}>x</Squircle>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.style.borderRadius).toBe('20px');
  });

  it('token name resolves to var(--radius-<token>)', () => {
    const { container } = render(<Squircle radius="surface">x</Squircle>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.style.borderRadius).toBe('var(--radius-surface)');
  });

  it('all 5 token names resolve correctly', () => {
    const tokens = ['shell', 'surface', 'container', 'control', 'chip'] as const;
    for (const t of tokens) {
      const { container, unmount } = render(<Squircle radius={t}>x</Squircle>);
      const el = container.firstElementChild as HTMLElement;
      expect(el.style.borderRadius).toBe(`var(--radius-${t})`);
      unmount();
    }
  });

  it('arbitrary CSS string passes through unchanged', () => {
    const { container } = render(<Squircle radius="1rem">x</Squircle>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.style.borderRadius).toBe('1rem');
  });
});

describe('<Squircle> — smoothing resolution', () => {
  /**
   * NOTE on jsdom: `corner-shape` is unknown to jsdom's CSS parser, so its
   * value validator only passes universal `var(...)` references. Numeric
   * literals are dropped from the inline style string — a jsdom artifact,
   * not a real-browser behavior. Real browsers accept any string value
   * for unknown properties (forward-compat). We assert what jsdom reliably
   * preserves and trust the production code path for the rest.
   */

  it('default smoothing emits corner-shape with var(--corner-smoothing)', () => {
    const { container } = render(<Squircle>x</Squircle>);
    const el = container.firstElementChild as HTMLElement;
    const styleAttr = el.getAttribute('style') ?? '';
    expect(styleAttr).toContain('corner-shape:');
    expect(styleAttr).toContain('squircle var(--corner-smoothing)');
  });

  it('explicit smoothing prop overrides default at the React level', () => {
    // Verify the prop is read; jsdom drops literal-numeric values, so we
    // assert via element absence-of-default-token instead.
    const { container } = render(<Squircle smoothing={0.4}>x</Squircle>);
    const el = container.firstElementChild as HTMLElement;
    const styleAttr = el.getAttribute('style') ?? '';
    // The default var() reference must NOT appear when smoothing is overridden.
    expect(styleAttr).not.toContain('var(--corner-smoothing)');
  });
});

describe('<Squircle> — pass-through', () => {
  it('forwards className', () => {
    const { container } = render(<Squircle className="custom-cls">x</Squircle>);
    const el = container.firstElementChild as HTMLElement;
    expect(el.classList.contains('custom-cls')).toBe(true);
  });

  it('merges style prop with internal styles', () => {
    const { container } = render(
      <Squircle radius={12} style={{ background: 'red', padding: '8px' }}>x</Squircle>,
    );
    const el = container.firstElementChild as HTMLElement;
    expect(el.style.borderRadius).toBe('12px');
    expect(el.style.backgroundColor).toBe('red');
    expect(el.style.padding).toBe('8px');
  });

  it('forwards arbitrary HTML attributes', () => {
    const { container } = render(
      <Squircle id="my-id" data-testid="sq" aria-label="hello">
        x
      </Squircle>,
    );
    const el = container.firstElementChild as HTMLElement;
    expect(el.id).toBe('my-id');
    expect(el.getAttribute('data-testid')).toBe('sq');
    expect(el.getAttribute('aria-label')).toBe('hello');
  });

  it('forwards onClick', () => {
    const onClick = vi.fn();
    const { container } = render(
      <Squircle as="button" onClick={onClick}>
        x
      </Squircle>,
    );
    (container.firstElementChild as HTMLElement).click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe('<Squircle> — ref forwarding', () => {
  it('forwards ref to underlying element (div default)', () => {
    const ref = createRef<HTMLElement>();
    render(<Squircle ref={ref}>x</Squircle>);
    expect(ref.current).toBeInstanceOf(HTMLElement);
    expect(ref.current?.tagName).toBe('DIV');
  });

  it('forwards ref to button when polymorphic', () => {
    const ref = createRef<HTMLElement>();
    render(
      <Squircle as="button" ref={ref}>
        x
      </Squircle>,
    );
    expect(ref.current?.tagName).toBe('BUTTON');
  });

  it('callback ref invoked with element', () => {
    const cb = vi.fn();
    render(<Squircle ref={cb}>x</Squircle>);
    expect(cb).toHaveBeenCalled();
    const callArg = cb.mock.calls[0][0];
    expect(callArg).toBeInstanceOf(HTMLElement);
  });
});

describe('<Squircle> — precise mode (SVG fallback path)', () => {
  it('without precise: clip-path is not applied', () => {
    const { container } = render(<Squircle radius={16}>x</Squircle>);
    const el = container.firstElementChild as HTMLElement;
    // jsdom returns "" for unset
    expect(el.style.clipPath).toBe('');
  });

  it('precise mode mounts without throwing (ResizeObserver mocked)', () => {
    expect(() => {
      render(
        <Squircle radius={16} precise>
          x
        </Squircle>,
      );
    }).not.toThrow();
  });
});
