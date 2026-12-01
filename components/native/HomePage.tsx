import { CodeLookup } from './CodeLookup';
import type { NativeRouteProps } from './registry';
import { SiteFooter, SiteHeader } from '@/components/site/SiteChrome';
import { CopyParagraphs, InlineCopy } from '@/components/site/InlineCopy';
import { uiStringsFor } from '@/lib/ui-strings';

export function HomePage({ route, content, config }: NativeRouteProps) {
  const ui = uiStringsFor(config.language);
  const { sections, faq, ctas } = content;

  return (
    <>
      <SiteHeader config={config} />
      <main id="main-content" className="code-page" tabIndex={-1}>
        <div className="hero wrap">
          <h1>{content.h1}</h1>
          <p className="lead"><InlineCopy text={content.heroText} /></p>
        </div>
        {sections?.map((section, index) => (
          <div key={section.id}>
            {index === sections.length - 1 && Boolean(faq?.length) && (
              <section className="wrap faq-section" aria-labelledby="faq-heading">
                <div className="reading">
                  <h2 id="faq-heading">{ui.frequentlyAskedQuestions}</h2>
                  {faq?.map(({ question, answer }) => (
                    <details key={question} className="disclosure">
                      <summary>{question}</summary>
                      <CopyParagraphs text={answer} />
                    </details>
                  ))}
                </div>
              </section>
            )}
            <section id={section.id} className={section.table ? 'wrap code-section' : `wrap home-section home-section--${section.id}`} aria-labelledby={`${section.id}-heading`}>
              {section.table ? (
                <CodeLookup table={section.table} title={section.title} headingId={`${section.id}-heading`} description={section.body} ui={ui} />
              ) : (
                <div className="reading">
                  <div>
                    <h2 id={`${section.id}-heading`}>{section.title}</h2>
                    <CopyParagraphs text={section.body} />
                    {section.steps?.length ? (
                      <ol className="guide-steps">
                        {section.steps.map((step) => (
                          <li key={step.title}>
                            <h3>{step.title}</h3>
                            <CopyParagraphs text={step.body} />
                          </li>
                        ))}
                      </ol>
                    ) : null}
                    {section.items?.length ? (
                      <ul className="copy-list">
                        {section.items.map((item) => <li key={item.title}><h3>{item.title}</h3><CopyParagraphs text={item.body} /></li>)}
                      </ul>
                    ) : null}
                    {index === sections.length - 1 && ctas?.filter(({ href }) => href.startsWith('#')).map(({ href, label }) => (
                      <a key={href} className="button button--primary" href={href}>{label}</a>
                    ))}
                  </div>

                </div>
              )}
            </section>
          </div>
        ))}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
