import type { AccentKey, FontKey } from '../types/portfolio';

const VALID_FONTS = new Set<FontKey>([
  'inherit',
  'syne',
  'bricolage',
  'poster',
  'instrument',
  'editorial',
  'sans',
  'display',
  'mono',
  'pixel',
  'handwritten',
]);

const VALID_ACCENTS = new Set<AccentKey>([
  'none',
  'green',
  'blue',
  'pink',
  'amber',
  'coral',
]);

export function isValidFontKey(value: unknown): value is FontKey {
  return typeof value === 'string' && VALID_FONTS.has(value as FontKey);
}

export function isValidAccentKey(value: unknown): value is AccentKey {
  return typeof value === 'string' && VALID_ACCENTS.has(value as AccentKey);
}

export function fontKeyToCssFamily(font: FontKey): string | undefined {
  switch (font) {
    case 'syne':
      return 'var(--font-syne)';
    case 'bricolage':
      return 'var(--font-bricolage)';
    case 'poster':
      return 'var(--font-poster)';
    case 'instrument':
      return 'var(--font-instrument)';
    case 'editorial':
      return 'var(--font-editorial)';
    case 'sans':
      return 'var(--font-sans)';
    case 'display':
      return 'var(--font-display-geo)';
    case 'mono':
      return 'var(--font-mono)';
    case 'pixel':
      return 'var(--font-pixel)';
    case 'handwritten':
      return 'var(--font-handwritten)';
    case 'inherit':
    default:
      return undefined;
  }
}

export function accentKeyToClassName(accent?: AccentKey): string | undefined {
  switch (accent) {
    case 'green':
      return 'rt-accent-green';
    case 'blue':
      return 'rt-accent-blue';
    case 'pink':
      return 'rt-accent-pink';
    case 'amber':
      return 'rt-accent-amber';
    case 'coral':
      return 'rt-accent-coral';
    default:
      return undefined;
  }
}

export interface RichNodeText {
  type: 'text';
  text: string;
}

export interface RichNodeBreak {
  type: 'br';
}

export interface RichNodeElement {
  type: 'b' | 'i' | 'u' | 'span';
  font?: FontKey;
  accent?: AccentKey;
  children: RichAstNode[];
}

export type RichAstNode = RichNodeText | RichNodeBreak | RichNodeElement;

function decodeEntities(raw: string): string {
  return raw
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'");
}

export function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Pure, deterministic HTML tokenizer & AST parser that ONLY permits:
 * <b>/<strong>, <i>/<em>, <u>, <br>, and <span data-font="..." data-accent="...">.
 * Every other tag or attribute is stripped so XSS is impossible without innerHTML.
 */
export function parseSafeRichHtml(input: string): RichAstNode[] {
  const root: RichAstNode[] = [];
  const stack: RichNodeElement[] = [];

  const currentList = (): RichAstNode[] =>
    stack.length > 0 ? stack[stack.length - 1].children : root;

  const pushText = (txt: string) => {
    if (!txt) return;
    const list = currentList();
    const prev = list[list.length - 1];
    if (prev && prev.type === 'text') {
      prev.text += txt;
    } else {
      list.push({ type: 'text', text: txt });
    }
  };

  const tagRegex = /<\/?([a-zA-Z0-9]+)(\s[^>]*)?\/?>/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tagRegex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      pushText(decodeEntities(input.slice(lastIndex, match.index)));
    }
    lastIndex = tagRegex.lastIndex;

    const fullTag = match[0];
    const tagName = match[1].toLowerCase();
    const attrs = match[2] ?? '';
    const isClosing = fullTag.startsWith('</');

    if (tagName === 'br' || tagName === 'div' || tagName === 'p') {
      if (!isClosing && tagName === 'br') {
        currentList().push({ type: 'br' });
      } else if (isClosing && (tagName === 'div' || tagName === 'p')) {
        currentList().push({ type: 'br' });
      }
      continue;
    }

    let normalized: 'b' | 'i' | 'u' | 'span' | null = null;
    if (tagName === 'b' || tagName === 'strong') normalized = 'b';
    else if (tagName === 'i' || tagName === 'em') normalized = 'i';
    else if (tagName === 'u') normalized = 'u';
    else if (tagName === 'span') normalized = 'span';

    if (!normalized) {
      continue;
    }

    if (isClosing) {
      for (let i = stack.length - 1; i >= 0; i--) {
        if (stack[i].type === normalized) {
          stack.splice(i);
          break;
        }
      }
    } else {
      let fontAttr: FontKey | undefined;
      let accentAttr: AccentKey | undefined;
      if (normalized === 'span') {
        const fontMatch = /data-font=["']?([a-z]+)["']?/i.exec(attrs);
        if (fontMatch && isValidFontKey(fontMatch[1].toLowerCase())) {
          fontAttr = fontMatch[1].toLowerCase() as FontKey;
        }
        const accentMatch = /data-accent=["']?([a-z]+)["']?/i.exec(attrs);
        if (accentMatch && isValidAccentKey(accentMatch[1].toLowerCase())) {
          accentAttr = accentMatch[1].toLowerCase() as AccentKey;
        }
      }
      const node: RichNodeElement = {
        type: normalized,
        font: fontAttr,
        accent: accentAttr,
        children: [],
      };
      currentList().push(node);
      stack.push(node);
    }
  }

  if (lastIndex < input.length) {
    pushText(decodeEntities(input.slice(lastIndex)));
  }

  return root;
}

export function serializeRichAst(nodes: RichAstNode[]): string {
  return nodes
    .map((node) => {
      if (node.type === 'text') {
        return escapeHtml(node.text);
      }
      if (node.type === 'br') {
        return '<br>';
      }
      const inner = serializeRichAst(node.children);
      if (!inner) return '';
      if (node.type === 'span') {
        const attrs: string[] = [];
        if (node.font && node.font !== 'inherit') {
          attrs.push(`data-font="${node.font}"`);
        }
        if (node.accent && node.accent !== 'none') {
          attrs.push(`data-accent="${node.accent}"`);
        }
        if (attrs.length > 0) {
          return `<span ${attrs.join(' ')}>${inner}</span>`;
        }
        return inner;
      }
      return `<${node.type}>${inner}</${node.type}>`;
    })
    .join('');
}

export function sanitizeRichHtml(input: string): string {
  const cleaned = serializeRichAst(parseSafeRichHtml(input));
  return cleaned.replace(/(?:<br>\s*)+$/i, '');
}

export function stripRichHtmlToPlainText(input: string): string {
  const walk = (nodes: RichAstNode[]): string =>
    nodes
      .map((n) => {
        if (n.type === 'text') return n.text;
        if (n.type === 'br') return ' ';
        return walk(n.children);
      })
      .join('');
  return walk(parseSafeRichHtml(input)).trim();
}
