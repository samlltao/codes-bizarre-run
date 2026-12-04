import { CodeLookup } from './CodeLookup';
import type { NativeRouteProps } from './registry';
import { SiteFooter, SiteHeader } from '@/components/site/SiteChrome';
import { CopyParagraphs, InlineCopy } from '@/components/site/InlineCopy';
import { imageDerivatives } from '@/lib/images';
import { uiStringsFor } from '@/lib/ui-strings';

export function HomePage({ route, content, config }: NativeRouteProps) {
  const ui = uiStringsFor(config.language);
  const { sections, faq, ctas } = content;
  const artwork = content.hero;
  const gallery = config.assetPlan?.filter(({ route: page, role }) => page === route.path && role === 'gallery-media') ?? [];
  const firstSentenceEnd = content.heroText.indexOf('. ');
  const lede = firstSentenceEnd < 0 ? content.heroText : content.heroText.slice(0, firstSentenceEnd + 1);
  const introNotes = content.heroText.slice(lede.length).trim();
  const artworkImages = artwork ? imageDerivatives(artwork.src) : null;

  const gallerySections = ['sources', 'redeem', 'when-a-code-fails'];

  return (
    <>
      <SiteHeader config={config} />
      <main id="main-content" className="code-page" tabIndex={-1}>
        <div className="hero wrap">
          <h1>{content.h1}</h1>
          <p className="lead"><InlineCopy text={lede} /></p>
        </div>
        {sections?.map((section, index) => (
          <div key={section.id}>
            {index === sections.length - 1 && Boolean(faq?.length) && (
              <section className="wrap faq-section" aria-labelledby="faq-heading">
                <div className="reading">
                  <h2 id="faq-heading">{ui.frequentlyAskedQuestions}</h2>
                  {faq?.map(({ question, answer }) => (
                    <details key={question} className="disclosure" open>
                      <summary>{question}</summary>
                      <CopyParagraphs text={answer} />
                    </details>
                  ))}
                </div>
              </section>
            )}
            <section id={section.id} className={section.table ? 'wrap code-section' : `wrap home-section home-section--${section.id}`} aria-labelledby={`${section.id}-heading`}>
              {section.table ? (
                <>
                  <CodeLookup table={section.table} title={section.title} headingId={`${section.id}-heading`} ui={ui} />
                  <div className="lookup-note">
                    <CopyParagraphs text={section.body} />
                    {introNotes && <CopyParagraphs text={introNotes} />}
                  </div>
                </>
              ) : (
                <div className={section.id === 'redeem' && artwork ? 'redeem-layout' : 'reading'}>
                  <div>
                    <h2 id={`${section.id}-heading`}>{section.title}</h2>
                    <CopyParagraphs text={section.body} />
                    {section.id === 'redeem' && (
                      <p>For more detail on entering a code and reading the game’s response, see <a href="/guides/how-to-redeem/">How to Redeem A Bizarre Run Codes</a>.</p>
                    )}
                    {section.id === 'sources-and-follow-up' && (
                      <p>For what changed since your last visit, see <a href="/updates/">Code updates</a>.</p>
                    )}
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
                  {section.id === 'redeem' && artwork && (
                    <figure className="redeem-artwork">
                      <picture>
                        {artworkImages?.sources.map(({ type, srcSet }) => (
                          <source key={type} type={type} srcSet={srcSet} sizes="(min-width: 900px) 400px, calc(100vw - 40px)" />
                        ))}
                        <img
                          src={artwork.src}
                          alt={artwork.alt}
                          width={artworkImages?.width}
                          height={artworkImages?.height}
                          loading="lazy"
                          decoding="async"
                        />
                      </picture>
                      {artwork.credit && (
                        <figcaption>
                          {artwork.sourceUrl ? <a data-measure-source href={artwork.sourceUrl}>{artwork.credit}</a> : artwork.credit}
                        </figcaption>
                      )}
                    </figure>
                  )}
                </div>
              )}
            </section>
            {gallerySections.indexOf(section.id) !== -1 && gallery.length > 0 && (
              <div className="wrap home-gallery">
                {gallery.slice(gallerySections.indexOf(section.id) * 2, (gallerySections.indexOf(section.id) + 1) * 2).map(({ path, alt }) => (
                  <img key={path} src={path} alt={alt} loading="lazy" decoding="async" />
                ))}
              </div>
            )}
          </div>
        ))}
      </main>
      <SiteFooter config={config} />
    </>
  );
}
