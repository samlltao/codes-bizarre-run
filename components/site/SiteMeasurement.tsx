'use client';

import { useEffect } from 'react';
import config from '../../lib/site-config.json';
import { allowsMeasurement, reportSiteEvent } from '../../lib/site-events';

type AnalyticsTags = {
  ga4?: string;
  plausible?: { src: string; domain: string };
  clarity?: string;
  cloudflare?: string;
};

function loadAnalyticsTags() {
  if (process.env.NEXT_PUBLIC_BUILD_ENV !== 'production' || !allowsMeasurement()) return;
  const { analyticsTags } = config as { analyticsTags?: AnalyticsTags };
  if (!analyticsTags) return;
  const browser = window as Window & {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[][] };
  };
  function addTag(id: string, src: string, attributes: Record<string, string> = {}) {
    if (document.getElementById(id)) return;
    const script = document.createElement('script');
    script.id = id;
    script.async = true;
    script.src = src;
    for (const [key, value] of Object.entries(attributes)) script.setAttribute(key, value);
    document.head.appendChild(script);
  }
  if (analyticsTags.ga4 && !browser.gtag) {
    browser.dataLayer ??= [];
    browser.gtag = function () { browser.dataLayer?.push(arguments); };
    browser.gtag('js', new Date());
    browser.gtag('config', analyticsTags.ga4, { send_page_view: false });
    addTag('analytics-ga4', `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(analyticsTags.ga4)}`);
  }
  if (analyticsTags.plausible) {
    addTag('analytics-plausible', analyticsTags.plausible.src, { 'data-domain': analyticsTags.plausible.domain });
  }
  if (analyticsTags.clarity && !browser.clarity) {
    const clarity = (...args: unknown[]) => { (clarity.q ??= []).push(args); };
    clarity.q = [] as unknown[][];
    browser.clarity = clarity;
    addTag('analytics-clarity', `https://www.clarity.ms/tag/${encodeURIComponent(analyticsTags.clarity)}`);
  }
  if (analyticsTags.cloudflare) {
    addTag('analytics-cloudflare', 'https://static.cloudflareinsights.com/beacon.min.js', {
      'data-cf-beacon': JSON.stringify({ token: analyticsTags.cloudflare }),
    });
  }
}

export function SiteMeasurement() {
  useEffect(() => {
    function view(event?: PageTransitionEvent) {
      if (event && !event.persisted) return;
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
      const entrance = !event && navigation?.type !== 'reload' &&
        (!document.referrer || new URL(document.referrer).host !== location.host);
      reportSiteEvent('page_view', entrance ? { entrance: true } : {});
    }
    function source(event: MouseEvent) {
      if (event.defaultPrevented || (event.type === 'auxclick' && event.button !== 1)) return;
      const link = event.target instanceof Element && event.target.closest('a[data-measure-source]');
      if (link) reportSiteEvent('source_open', { action_type: 'source_link' });
    }
    loadAnalyticsTags();
    view();
    window.addEventListener('pageshow', view);
    document.addEventListener('click', source);
    document.addEventListener('auxclick', source);
    return () => {
      window.removeEventListener('pageshow', view);
      document.removeEventListener('click', source);
      document.removeEventListener('auxclick', source);
    };
  }, []);
  return null;
}
