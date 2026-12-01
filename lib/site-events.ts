type EventName = 'page_view' | 'task_start' | 'task_complete' | 'export' | 'source_open' | 'correction_submit';
type EventProps = {
  entrance?: true;
  task_type?: 'code_lookup' | 'redemption_guide';
  result_status?: 'success' | 'empty';
  action_type?: 'copy' | 'source_link' | 'correction_form';
};

type EventWindow = Window & {
  __shipsiteEvents?: { name: EventName; path: string; at: string }[];
  gtag?: (command: string, name: string, props: object) => void;
  plausible?: (name: string, options: { props: object }) => void;
  clarity?: (command: string, name: string) => void;
};

export function allowsMeasurement() {
  const privacy = navigator as Navigator & { globalPrivacyControl?: boolean };
  return privacy.doNotTrack !== '1' && privacy.globalPrivacyControl !== true;
}

export function reportSiteEvent(name: EventName, props: EventProps = {}) {
  if (!allowsMeasurement()) return;
  const browser = window as EventWindow;
  const path = location.pathname;
  const details = { ...props, page_path: path };
  (browser.__shipsiteEvents ??= []).push({ name, path, at: new Date().toISOString() });

  const url = '/api/_site/events';
  const body = JSON.stringify({ name, path, props: details });
  try {
    if (!navigator.sendBeacon?.(url, new Blob([body], { type: 'application/json' }))) {
      void fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: true })
        .then((response) => response.body?.cancel()).catch(() => {});
    }
  } catch { /* Measurement must not interrupt the action. */ }

  if (process.env.NEXT_PUBLIC_BUILD_ENV === 'production') {
    try { browser.gtag?.('event', name, details); } catch {}
    try { browser.plausible?.(name, { props: details }); } catch {}
    try { browser.clarity?.('event', name); } catch {}
  }
}
