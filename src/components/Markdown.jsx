import ReactMarkdown from 'react-markdown';
import remarkDirective from 'remark-directive';
import { Link } from 'react-router-dom';
import Icon from './Icon.jsx';

/**
 * Turns the `:::largeCallout{...}` block into an element React can render, and
 * puts back any other `:word` the directive syntax would otherwise swallow
 * (a translation can easily contain a colon followed by a letter).
 */
function remarkCallouts() {
  const walk = (node) => {
    if (!Array.isArray(node.children)) return;

    node.children = node.children.map((child) => {
      if (child.type === 'containerDirective' && child.name === 'largeCallout') {
        child.data = {
          hName: 'large-callout',
          hProperties: { 'data-attrs': JSON.stringify(child.attributes || {}) },
        };
        return child;
      }
      if (child.type === 'textDirective') {
        return { type: 'text', value: `:${child.name}` };
      }
      if (child.type === 'leafDirective' || child.type === 'containerDirective') {
        return { type: 'paragraph', children: child.children || [] };
      }
      return child;
    });

    node.children.forEach(walk);
  };

  return (tree) => walk(tree);
}

const FACTS = [
  ['amountIconText', 'coin'],
  ['filingTypeIconText', 'document'],
  ['frequencyIconText', 'calendar'],
  ['phoneIconLabel', 'phone'],
];

function LargeCallout({ 'data-attrs': json, children }) {
  let attrs = {};
  try {
    attrs = JSON.parse(json || '{}');
  } catch {
    /* malformed attributes: show the body only */
  }

  const facts = FACTS.filter(([key]) => attrs[key]);

  return (
    <aside className="callout">
      {attrs.headerText && <p className="callout__head">{attrs.headerText}</p>}
      {facts.length > 0 && (
        <ul className="callout__facts">
          {facts.map(([key, icon]) => (
            <li key={key}>
              <span>
                <Icon name={icon} />
              </span>
              {attrs[key]}
            </li>
          ))}
        </ul>
      )}
      <div className="callout__body">{children}</div>
    </aside>
  );
}

function Anchor({ href = '', children }) {
  if (href.startsWith('/')) return <Link to={href}>{children}</Link>;
  return <a href={href}>{children}</a>;
}

const COMPONENTS = { a: Anchor, 'large-callout': LargeCallout };
const INLINE_COMPONENTS = { a: Anchor, p: ({ children }) => <>{children}</> };

/** A Markdown document, such as the body of a funding program. */
export default function Markdown({ children }) {
  return (
    <div className="prose">
      <ReactMarkdown remarkPlugins={[remarkDirective, remarkCallouts]} components={COMPONENTS}>
        {children}
      </ReactMarkdown>
    </div>
  );
}

/** One line of Markdown (bold, links) with no wrapping paragraph. */
export function InlineMarkdown({ children }) {
  return (
    <ReactMarkdown components={INLINE_COMPONENTS} allowedElements={['p', 'strong', 'em', 'a', 'code']} unwrapDisallowed>
      {String(children || '')}
    </ReactMarkdown>
  );
}
