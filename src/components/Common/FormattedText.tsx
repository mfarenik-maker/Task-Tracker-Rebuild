import React from 'react';
import { InlineNode, parseInline } from '../../utils/richText';

function renderNodes(nodes: InlineNode[], keyPrefix: string): React.ReactNode[] {
  return nodes.map((node, i) => {
    const key = `${keyPrefix}-${i}`;
    if (node.type === 'text') return <React.Fragment key={key}>{node.text}</React.Fragment>;
    const children = renderNodes(node.children, key);
    if (node.type === 'bold') return <strong key={key} className="font-bold">{children}</strong>;
    if (node.type === 'italic') return <em key={key} className="italic">{children}</em>;
    return <u key={key} className="underline underline-offset-2">{children}</u>;
  });
}

/**
 * Shows note text with **bold**, *italic* and __underline__ applied.
 * Built from React elements (never raw HTML), so note text can't inject markup.
 */
export const FormattedText: React.FC<{ text: string | undefined | null }> = ({ text }) => {
  if (!text) return null;
  return <>{renderNodes(parseInline(text), 'f')}</>;
};
