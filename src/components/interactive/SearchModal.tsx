import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { Locale } from '../../lib/docs-nav';
import './search.css';

export interface SearchEntry {
  title: string;
  description: string;
  section: string;
  href: string;
  keywords: string;
}

interface Props {
  locale: Locale;
  entries: SearchEntry[];
  compact?: boolean;
}

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

export default function SearchModal({ locale, entries, compact }: Props) {
  const zh = locale === 'zh-cn';
  const label = zh ? '搜索文档' : 'Search docs';
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);

  const results = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/);
    return entries.filter(item => {
      const haystack = [item.title, item.description, item.section, item.keywords].join(' ').toLowerCase();
      return terms.every(term => haystack.includes(term));
    });
  }, [entries, query]);

  function show() {
    dialog.current?.showModal();
    input.current?.focus();
  }

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.isComposing || !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      event.preventDefault();
      if (dialog.current?.open) dialog.current.close();
      else show();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  function reset(value: string) {
    setQuery(value);
    setActive(0);
    list.current?.scrollTo(0, 0);
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing || !results.length) return;
    if (event.key === 'Enter') {
      window.location.assign(results[active].href);
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      const index = (active + step + results.length) % results.length;
      setActive(index);
      list.current?.children[index]?.scrollIntoView({ block: 'nearest' });
    }
  }

  return (
    <>
      <button type="button" className="search-trigger" aria-label={label} aria-haspopup="dialog" onClick={show}>
        <SearchIcon />
        {!compact && <><span>{label}</span><kbd>Ctrl K</kbd></>}
      </button>
      <dialog ref={dialog} className="doc-search" aria-label={label} onClose={() => reset('')}
        onClick={event => { if (event.target === dialog.current) dialog.current.close(); }}>
        <div className="search-row">
          <SearchIcon />
          <input ref={input} value={query} onChange={event => reset(event.target.value)} onKeyDown={onKeyDown}
            role="combobox" aria-expanded="true" aria-controls="search-results" aria-autocomplete="list"
            aria-activedescendant={results.length ? 'result-' + active : undefined} aria-label={label}
            placeholder={zh ? '搜索指南、命令或设置项' : 'Search guides, commands and settings'} />
          <button type="button" aria-label={zh ? '关闭' : 'Close'} onClick={() => dialog.current?.close()}>Esc</button>
        </div>
        <div ref={list} className="search-results" id="search-results" role="listbox" aria-label={label}>
          {results.map((item, idx) => (
            <a key={item.href} href={item.href} id={'result-' + idx} role="option"
              aria-selected={idx === active} tabIndex={-1} onMouseMove={() => setActive(idx)}>
              <strong>{item.title}</strong>
              <span>{item.section}</span>
              <p>{item.description}</p>
            </a>
          ))}
        </div>
        {!results.length && <p role="status">{zh ? '没有找到相关文档，试试其他关键词。' : 'No matches. Try another keyword.'}</p>}
      </dialog>
    </>
  );
}
