'use client';

import { reportSiteEvent } from '../../lib/site-events';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { capabilityById, capabilityRunners } from '@/lib/capabilities';
import type { PageTable } from '@/lib/content';
import type { UiStrings } from '@/lib/ui-strings';
import { InlineCopy } from '@/components/site/InlineCopy';

const toolId = 'code-lookup';
const pageSize = 3;
const displayDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });
const wikiUrl = 'https://a-bizarre-run.wiki/codes/';
const beebomUrl = 'https://beebom.com/a-bizarre-run-codes/';

function sourceName(url: string, fallback: string) {
  if (url === wikiUrl) return 'A Bizarre Run Wiki';
  if (url === beebomUrl) return 'Beebom';
  return fallback;
}

export function CodeLookup({ table, title, headingId, ui }: { table: PageTable; title: string; headingId: string; ui: UiStrings }) {
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [missingQuery, setMissingQuery] = useState(false);
  const [busy, setBusy] = useState(false);
  const [matches, setMatches] = useState<Set<string> | null>(null);
  const [searchFailed, setSearchFailed] = useState(false);
  const [copied, setCopied] = useState<number | null>(null);
  const [copyStatus, setCopyStatus] = useState('');
  const rows = table.rows.map((row, index) => ({ row, index })).filter(({ row }) => !matches || matches.has(row.cells[0].toLowerCase()));
  const groups = new Map<string, typeof rows>();
  for (const entry of rows) {
    const status = entry.row.status || 'unconfirmed';
    const group = groups.get(status);
    if (group) group.push(entry);
    else groups.set(status, [entry]);
  }
  const [page, setPage] = useState(0);
  const pageCount = Math.ceil(rows.length / pageSize);
  const pageRows = new Set([...groups.values()].flat().slice(page * pageSize, (page + 1) * pageSize));
  const ready = Boolean(query.trim());
  const state = busy ? 'working' : missingQuery || searchFailed ? 'error' : !matches ? 'idle' : rows.length ? 'success' : 'empty';

  const reportedMatches = useRef<Set<string> | null>(null);

  useEffect(() => {
    if (matches === null || matches === reportedMatches.current) return;
    reportedMatches.current = matches;
    reportSiteEvent('task_complete', {
      task_type: 'code_lookup',
      result_status: matches.size ? 'success' : 'empty',
    });
  }, [matches]);

  async function findCode(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    if (!ready) {
      setMissingQuery(true);
      input.current?.focus();
      return;
    }
    setMissingQuery(false);
    setBusy(true);
    setSearchFailed(false);
    setPage(0);
    setCopied(null);
    setCopyStatus('');
    try {
      reportSiteEvent('task_start', { task_type: 'code_lookup' });
      const response = await capabilityRunners[toolId]({ query: query.trim() }, {
        dataset: table,
        params: capabilityById(toolId)?.params ?? {},
      });
      if (response.status !== 'success' && response.status !== 'empty') throw new Error('Lookup failed');
      setMatches(new Set(response.table?.rows.map((row) => row.cells[0].toLowerCase())));
    } catch {
      setSearchFailed(true);
      setMatches(null);
    } finally {
      setBusy(false);
    }
  }

  async function copyCode(code: string, index: number) {
    setCopyStatus('');
    try {
      await navigator.clipboard.writeText(code);
      reportSiteEvent('export', { task_type: 'code_lookup', action_type: 'copy' });
      setCopied(index);
      setCopyStatus(`${code} ${ui.lookupCopied.toLowerCase()}`);
    } catch {
      setCopied(null);
      setCopyStatus(ui.lookupCopyFailed);
    }
  }

  const date = table.lastCheckedAt;
  const checked = date ? displayDate.format(new Date(date)) : null;

  return (
    <div className="code-console" data-tool={toolId} data-capability={toolId} data-operation="dataset-query" data-state={state}>
      <div className="lookup-head">
        <h2 id={headingId}>{title}</h2>
        <form className="lookup-form" onSubmit={findCode}>
          <div className="lookup-input">
            <label className="sr-only" htmlFor="code-query">{ui.lookupLabel}</label>
            <input ref={input} id="code-query" name="query" data-tool-input="query" type="search" placeholder={ui.lookupLabel} value={query} readOnly={busy} aria-invalid={missingQuery || undefined} aria-describedby={missingQuery ? "code-query-error" : undefined} onChange={(event) => {
              setQuery(event.target.value);
              setMissingQuery(false);
              setSearchFailed(false);
              if (!event.target.value.trim()) {
                setMatches(null);
                setPage(0);
              }
            }} autoComplete="off" autoCapitalize="off" spellCheck={false} />
            {missingQuery && <p id="code-query-error" className="lookup-feedback" role="alert">{ui.lookupMissingQuery}</p>}
          </div>
          <button data-tool-primary data-jtbd-action="run" type="submit" aria-disabled={busy || undefined} className="button button--primary">{busy ? ui.lookupSearching : ready ? ui.lookupAction : ui.lookupWaiting}</button>
          {busy && <p className="lookup-feedback" role="status">{ui.lookupSearching}</p>}
        </form>
      </div>
      {checked && <p className="lookup-date">{ui.lookupChecked} <time dateTime={date}>{checked}</time></p>}
      <p className={copied === null && copyStatus ? "lookup-feedback" : "sr-only"} role="status">{copyStatus}</p>
      <div className="lookup-results" data-tool-result data-tool-output>
        {searchFailed && <p role="status" className="lookup-message">{ui.lookupUnavailable}</p>}
        {matches && rows.length > 0 && <p className="sr-only" role="status">{ui.lookupMatch}: {rows.length}</p>}
        {rows.length ? (
          <table className="record-table">
            <caption className="sr-only">{table.caption}</caption>
            <thead><tr>{table.columns.map((column) => <th key={column} scope="col">{column}</th>)}<th scope="col"><span className="sr-only">{ui.lookupCopy}</span></th></tr></thead>
            {[...groups].filter(([, group]) => group.some(entry => pageRows.has(entry))).map(([status, group]) => (
            <tbody key={status} aria-label={status[0].toUpperCase() + status.slice(1)}>
              <tr className="record-group"><th colSpan={table.columns.length + 1} scope="rowgroup">{status[0].toUpperCase() + status.slice(1)} codes</th></tr>
              {group.filter(entry => pageRows.has(entry)).map(({ row, index }) => (
              <tr className="record" key={row.recordKey || row.cells[0]}>
                {row.cells.map((cell, column) => column === 0 ? (
                  <th key={column} scope="row" className="record-code"><code>{cell}</code></th>
                ) : (
                  <td key={column} data-column={table.columns[column]}>
                    <InlineCopy text={cell} />
                    {column === 2 && row.sourceUrl && <div className="record-sources">
                      <a data-measure-source href={row.sourceUrl}>{sourceName(row.sourceUrl, ui.lookupSource)}</a>{' '}
                      {row.cells[0] === '350KLIKES' && row.evidenceRefs?.includes('ev_161') && <><a data-measure-source href={beebomUrl}>Beebom</a>{' '}</>}
                      {row.observedAt && <span>Observed <time dateTime={row.observedAt}>{displayDate.format(new Date(row.observedAt))}</time></span>}
                    </div>}
                  </td>
                ))}
                <td className="record-action"><button type="button" className="copy-button" onClick={() => void copyCode(row.cells[0], index)} aria-label={copied === index ? ui.lookupCopied : ui.lookupCopyCode.replace('{code}', row.cells[0])}>{copied === index ? ui.lookupCopied : ui.lookupCopy}</button></td>
              </tr>
              ))}
            </tbody>
            ))}
          </table>
        ) : <p className="lookup-message" role="status">{ui.lookupNoResult}</p>}
        {pageCount > 1 && <div className="lookup-pages" role="group" aria-label={ui.lookupPages}>
          <button type="button" className="copy-button" disabled={page === 0} onClick={() => setPage(page - 1)}>{ui.lookupPrevious}</button>
          <p role="status">{ui.lookupPage.replace('{page}', String(page + 1)).replace('{total}', String(pageCount))}</p>
          <button type="button" className="copy-button" disabled={page + 1 >= pageCount} onClick={() => setPage(page + 1)}>{ui.lookupNext}</button>
        </div>}
      </div>
    </div>
  );
}
