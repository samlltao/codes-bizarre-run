import { CopyParagraphs, InlineCopy } from '@/components/site/InlineCopy';
import { SiteFooter, SiteHeader } from '@/components/site/SiteChrome';
import type { NativeRouteProps } from './registry';

export function UpdatesPage({ content, config, route }: NativeRouteProps) {
  const isRedemptionGuide = route.path === '/guides/how-to-redeem/';
  const isUpdates = route.path === '/updates/';
  return (
    <>
      <SiteHeader config={config} />
      <main id="main-content" className={`wrap inner-page${isRedemptionGuide ? ' redemption-guide' : isUpdates ? ' updates-page' : ''}`} tabIndex={-1}>
        <div className="reading">
          <header className="contact-opening updates-opening">
            <h1>{content.h1}</h1>
            <p className="lead"><InlineCopy text={content.heroText} /></p>
            {(isUpdates || isRedemptionGuide) && <p>Last updated: <time dateTime="2026-12-04" itemProp="dateModified">December 4, 2026</time></p>}
            {content.ctas?.map(({ href, label }) => (
              <a className="button button--primary" href={href} key={href}>{label}</a>
            ))}
          </header>
          {content.sections.map(({ id, title, body, items }) => {
            const ItemList = id === 'use-this-guide' ? 'ol' : 'ul';
            return (
              <section className="contact-guidance" id={id} key={id} aria-labelledby={`${id}-heading`}>
                <h2 id={`${id}-heading`}>{title}</h2>
                <CopyParagraphs text={body} />
                {items?.length ? (
                  <ItemList className={ItemList === 'ol' ? 'guide-steps' : 'copy-list'}>
                    {items.map((item) => (
                      <li key={item.title}>
                        <h3>{item.title}</h3>
                        <CopyParagraphs text={item.body} />
                      </li>
                    ))}
                  </ItemList>
                ) : null}
              </section>
            );
          })}
        </div>
      </main>
      <SiteFooter config={config} />
    </>
  );
}
