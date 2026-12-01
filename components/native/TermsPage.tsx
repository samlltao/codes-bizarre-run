import { CopyParagraphs, InlineCopy } from '@/components/site/InlineCopy';
import { SiteFooter, SiteHeader } from '@/components/site/SiteChrome';
import { uiStringsFor } from '@/lib/ui-strings';
import type { NativeRouteProps } from './registry';

export function TermsPage({ route, content, config }: NativeRouteProps) {
  const ui = uiStringsFor(config.language);
  const revision = content.schema?.dateModified;

  return (
    <>
      <SiteHeader config={config} />
      <main id="main-content" className="wrap terms-page" tabIndex={-1}>
        <div className="terms-sheet">
          <header className="document-opening">
            <h1>{content.h1}</h1>
            <p className="lead"><InlineCopy text={content.heroText} /></p>
            {typeof revision === 'string' && (
              <p className="revision">{ui.legalUpdated} <time dateTime={revision}>{revision}</time></p>
            )}
          </header>
          <nav className="terms-index" aria-label={ui.legalTopics}>
            <h2>{ui.legalTopics}</h2>
            <ul>{content.sections.map(({ id, title }) => <li key={id}><a href={`#${id}`}>{title}</a></li>)}</ul>
          </nav>
          <div className="terms-document">
            {content.sections.map(({ id, title, body }) => (
              <section className="document-section" id={id} key={id}>
                <h2>{title}</h2>
                <CopyParagraphs text={body} />
                {id === 'non-affiliation' && <a className="text-action" href="/#codes">{ui.legalCodes}</a>}
              </section>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
