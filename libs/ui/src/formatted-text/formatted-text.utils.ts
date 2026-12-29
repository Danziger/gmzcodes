import type {
  FormattedTextContent,
  FormattedTextMdxContent,
  FormattedTextPlainContent,
  FormattedTextReactElement,
  MdxStructureNode,
  TocHeading,
} from './formatted-text.types';

export function asArray<T>(value: T | T[]): T[] {
  return Array.isArray(value) ? value : [value];
}

export function isMdxContent(content: FormattedTextContent | undefined): content is FormattedTextMdxContent {
  return typeof content === 'function';
}

export function isPlainContent(content: FormattedTextContent | undefined): content is FormattedTextPlainContent {
  return typeof content === 'string' || Array.isArray(content);
}

/** Stable fragment id from a visible heading (ASCII, diacritics stripped). */
export function headingSlug(text: string): string {
  return text
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function isReactElement(node: unknown): node is FormattedTextReactElement {
  return typeof node === 'object' && node !== null && 'props' in node;
}

/** Plain text from a React child tree. */
export function plainText(node: unknown): string {
  if (node == null || typeof node === 'boolean') {
    return '';
  }

  if (typeof node === 'string' || typeof node === 'number') {
    return String(node);
  }

  if (Array.isArray(node)) {
    return node.map(plainText).join('');
  }

  if (isReactElement(node)) {
    return plainText(node.props?.children);
  }

  return '';
}

/** Structural outline of an MDX/Markdown source (ignores wording). */
export function extractMdxStructure(source: string): MdxStructureNode[] {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const out: MdxStructureNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i] ?? '';
    const trimmed = line.trim();

    const heading = /^(#{2,4})\s+/.exec(trimmed);
    if (heading) {
      const depth = heading[1].length as 2 | 3 | 4;
      if (depth >= 2 && depth <= 4) {
        out.push({ kind: 'heading', depth });
      }
      i += 1;
      continue;
    }

    if (/^<h([234])\b/i.test(trimmed)) {
      const depth = Number(trimmed.match(/^<h([234])\b/i)?.[1]) as 2 | 3 | 4;
      out.push({ kind: 'heading', depth });
      i += 1;
      continue;
    }

    if (/^<table\b/i.test(trimmed) || trimmed.startsWith('|')) {
      out.push({ kind: 'table' });
      if (trimmed.startsWith('|')) {
        i += 1;
        while (i < lines.length && (lines[i]?.trim().startsWith('|') ?? false)) {
          i += 1;
        }
      } else {
        i += 1;
        while (i < lines.length && !/^<\/table>/i.test(lines[i]?.trim() ?? '')) {
          i += 1;
        }
        i += 1;
      }
      continue;
    }

    if (/^[-*+]\s+/.test(trimmed) || /^<li\b/i.test(trimmed)) {
      let items = 0;
      while (i < lines.length) {
        const t = lines[i]?.trim() ?? '';
        if (/^[-*+]\s+/.test(t) || /^<li\b/i.test(t)) {
          items += 1;
          i += 1;
          continue;
        }
        if (t === '') {
          i += 1;
          if (items > 0 && i < lines.length && /^[-*+]\s+/.test(lines[i]?.trim() ?? '')) {
            continue;
          }
          break;
        }
        break;
      }
      if (items > 0) {
        out.push({ kind: 'list', items });
      }
      continue;
    }

    if (/^<[A-Z][A-Za-z0-9]*[\s/>]/.test(trimmed) && !trimmed.startsWith('<p')) {
      i += 1;
      continue;
    }

    if (trimmed !== '' && !trimmed.startsWith('import ') && !trimmed.startsWith('export ')) {
      out.push({ kind: 'paragraph' });
    }
    i += 1;
  }

  return out;
}

/** ATX headings for table-of-contents metadata (markdown `##` lines and explicit ids). */
export function headingsFromMdxSource(source: string): TocHeading[] {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const headings: TocHeading[] = [];

  for (const line of lines) {
    const trimmed = line.trim();
    const match = /^(#{2,4})\s+(.+?)(?:\s+\{#([a-z0-9-]+)\})?\s*$/.exec(trimmed);
    if (!match) {
      continue;
    }
    const depth = match[1].length as 2 | 3 | 4;
    if (depth < 2 || depth > 4) {
      continue;
    }
    const label = match[2].replace(/\*\*|__/g, '').trim();
    const id = match[3] ?? headingSlug(label);
    headings.push({ id, depth, label });
  }

  return headings;
}

export function structuresMatch(a: MdxStructureNode[], b: MdxStructureNode[]): boolean {
  if (a.length !== b.length) {
    return false;
  }

  return a.every((node, index) => {
    const other = b[index];
    if (node.kind !== other.kind) {
      return false;
    }
    if (node.kind === 'list' && other.kind === 'list') {
      return node.items === other.items;
    }
    if (node.kind === 'heading' && other.kind === 'heading') {
      return node.depth === other.depth;
    }
    return true;
  });
}
