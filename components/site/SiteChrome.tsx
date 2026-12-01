'use client';

import { usePathname } from 'next/navigation';
import Image from 'next/image';
import type { SiteConfig } from '@/lib/site-config';
import { uiStringsFor } from '@/lib/ui-strings';

export function SiteHeader({ config }: { config: SiteConfig }) {
  const currentPath = usePathname()?.replace(/\/$/, '') ?? '';
  const ui = uiStringsFor(config.language);
  return (
    <>
      <a className="skip-link" href="#main-content">{ui.siteSkip}</a>
      <header className="site-header">
        <div className="wrap site-header__inner">
          <a href="/" className="brand">
            {config.brandLogo && <Image src={config.brandLogo} width={32} height={32} alt="" unoptimized />}
            <span>{config.brandName}</span>
          </a>
          <nav className="site-nav" aria-label={ui.siteNavigation}>
            {config.nav.map(({ href, label }) => (
              <a key={href} href={href} aria-current={href.replace(/\/$/, '') === currentPath ? 'page' : undefined}>{label}</a>
            ))}
          </nav>
        </div>
      </header>
    </>
  );
}

export function SiteFooter({ config }: { config: SiteConfig }) {
  return (
    <footer className="site-footer">
      <div className="wrap site-footer__inner">
        <div className="site-footer__identity">
          <a href="/" className="brand">
            {config.brandLogo && <Image src={config.brandLogo} width={32} height={32} alt="" unoptimized />}
            <span>{config.brandName}</span>
          </a>
          {config.footerNote && <p>{config.footerNote}</p>}
        </div>
        {config.footerGroups?.map(({ title, links }) => (
          <nav key={title} aria-label={title} className="site-footer__group">
            <p>{title}</p>
            <ul>{links.map(({ href, label }) => <li key={href}><a href={href}>{label}</a></li>)}</ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
