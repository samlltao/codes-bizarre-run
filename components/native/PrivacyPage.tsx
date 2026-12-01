import { CopyParagraphs, InlineCopy } from '@/components/site/InlineCopy';
import { SiteFooter, SiteHeader } from '@/components/site/SiteChrome';
import { uiStringsFor } from '@/lib/ui-strings';
import type { NativeRouteProps } from './registry';

export function PrivacyPage({ route, content, config }: NativeRouteProps) {
  const ui = uiStringsFor(config.language);
  const revision = content.schema?.dateModified;

  return (
    <>
      <SiteHeader config={config} />
      <main id="main-content" className="wrap privacy-page" tabIndex={-1}>
        <article className="privacy-document reading" aria-labelledby="privacy-title">
          <header className="document-opening">
            <h1 id="privacy-title">{content.h1}</h1>
            <p className="lead"><InlineCopy text={content.heroText} /></p>
            {typeof revision === 'string' && (
              <p className="revision">{ui.legalUpdated} <time dateTime={revision}>{revision}</time></p>
            )}
          </header>
          {content.sections.map(({ id, title, body }) => (
            <section className={id === 'rights-contact' ? 'privacy-rights' : 'document-section'} id={id} key={id}>
              <h2>{title}</h2>
              <CopyParagraphs text={body} />
              {id === 'rights-contact' && <a className="text-action" href="/contact/">{ui.legalContact}</a>}
              {id === 'non-affiliation' && <a className="text-action" href="/#codes">{ui.legalCodes}</a>}
            </section>
          ))}
        </article>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
