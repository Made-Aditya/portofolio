import { Fragment, type CSSProperties, type ElementType, type ReactNode } from 'react';
import type { RichTextField } from '../types/portfolio';
import {
  type RichAstNode,
  accentKeyToClassName,
  fontKeyToCssFamily,
  parseSafeRichHtml,
} from '../utils/richText';

interface EditableTextProps {
  field: RichTextField;
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
}

function renderAstNodes(nodes: RichAstNode[], keyPrefix = 'rt'): ReactNode[] {
  return nodes.map((node, index) => {
    const key = `${keyPrefix}-${index}`;
    if (node.type === 'text') {
      return <Fragment key={key}>{node.text}</Fragment>;
    }
    if (node.type === 'br') {
      return <br key={key} />;
    }
    const children = renderAstNodes(node.children, key);
    if (node.type === 'b') {
      return (
        <strong key={key} className="font-bold">
          {children}
        </strong>
      );
    }
    if (node.type === 'i') {
      return (
        <em key={key} className="italic">
          {children}
        </em>
      );
    }
    if (node.type === 'u') {
      return (
        <u key={key} className="underline decoration-2 underline-offset-4">
          {children}
        </u>
      );
    }
    const inlineFont = node.font ? fontKeyToCssFamily(node.font) : undefined;
    const accentClass = accentKeyToClassName(node.accent);
    return (
      <span
        key={key}
        className={accentClass}
        style={inlineFont ? { fontFamily: inlineFont } : undefined}
      >
        {children}
      </span>
    );
  });
}

export function EditableText({
  field,
  as: Tag = 'span',
  className,
  style,
}: EditableTextProps) {
  const nodes = parseSafeRichHtml(field.html);
  const blockFont = fontKeyToCssFamily(field.font);
  const mergedStyle: CSSProperties | undefined = blockFont
    ? { ...style, fontFamily: blockFont }
    : style;

  return (
    <Tag className={className} style={mergedStyle}>
      {renderAstNodes(nodes)}
    </Tag>
  );
}
