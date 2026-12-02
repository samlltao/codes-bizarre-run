import Image from 'next/image';
import { SiteFooter, SiteHeader } from '@/components/site/SiteChrome';
import { CopyParagraphs, InlineCopy } from '@/components/site/InlineCopy';
import { uiStringsFor } from '@/lib/ui-strings';
import { ContactForm } from './ContactForm';
import type { NativeRouteProps } from './registry';

export function ContactPage({ config, route, content }: NativeRouteProps) {
  return <>
    <SiteHeader config={config} />
    <main id="main-content" className="wrap inner-page contact-page">
      <div className="contact-opening">
        <header><h1>{content.h1}</h1><p className="lead"><InlineCopy text={content.heroText} /></p></header>
        <ContactForm ui={uiStringsFor(config.language)} />
      </div>
      {content.sections.map(({ id, title, body, items, image }) => <section className={image ? 'contact-support' : 'contact-guidance'} key={id} id={id}>
        <div><h2>{title}</h2><CopyParagraphs text={body} /></div>
        {items && <dl>{items.map(item => <div key={item.title}><dt>{item.title}</dt><dd><CopyParagraphs text={item.body} /></dd></div>)}</dl>}
        {id === 'messages' && <p>See <a href="/updates/">Code updates</a> for how we check changes and what to include in a correction.</p>}
        {image && <figure><Image src={image.src} alt={image.alt} width={640} height={360} />{image.credit && <figcaption><a href={image.sourceUrl}>{image.credit}</a></figcaption>}</figure>}
      </section>)}
    </main>
    <SiteFooter config={config} />
  </>;
}
