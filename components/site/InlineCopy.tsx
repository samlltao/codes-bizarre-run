import { Fragment } from 'react';

// The approved copy uses inline Markdown links and emphasis, not raw HTML.
export function InlineCopy({ text }: { text: string }) {
  return text.split(/(\[[^\]]+\]\((?:https?:\/\/|\/|#)[^\s)]+\)|\*\*[^*]+\*\*|`[^`]+`)/g).map((part, index) => {
    const link = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(part);
    if (link) return <a key={index} href={link[2]}>{link[1]}</a>;
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`') && part.endsWith('`')) return <code key={index}>{part.slice(1, -1)}</code>;
    return <Fragment key={index}>{part}</Fragment>;
  });
}

export function CopyParagraphs({ text }: { text?: string }) {
  return text?.split(/\n\s*\n/).map((paragraph, index) => <p key={index}><InlineCopy text={paragraph} /></p>);
}
