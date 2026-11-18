import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { Locale } from '../../lib/docs-nav';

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
}

export default function SearchModal({ locale, entries }: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const isZh = locale === 'zh-cn';

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery('');
      setActiveIdx(0);
    }
  }, [open]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return entries;
    const terms = q.split(/\s+/);
    return entries.filter((item) => {
      const hay = `${item.title} ${item.description} ${item.section} ${item.keywords}`.toLowerCase();
      return terms.every((t) => hay.includes(t));
    });
  }, [entries, query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
    } else if (e.key === 'Enter' && filtered[activeIdx]) {
      window.location.href = filtered[activeIdx].href;
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group inline-flex items-center gap-2.5 rounded-lg border border-white/10 bg-[#141620] px-3 py-1.5 text-xs text-[#9ca1b4] transition hover:border-white/20 hover:bg-[#1a1d2a] hover:text-white cursor-pointer"
        aria-label={isZh ? '搜索文档' : 'Search documentation'}
      >
        <svg className="h-3.5 w-3.5 text-[#777c90] group-hover:text-[#ff6a00]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>
        <span className="hidden sm:inline">{isZh ? '搜索文档…' : 'Search docs…'}</span>
        <span className="hidden md:inline-flex">
          <kbd className="text-[10px] py-0.5 px-1.5">Ctrl K</kbd>
        </span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-xl overflow-hidden rounded-xl border border-[#3e3e4c] bg-[#161822] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3">
              <svg className="h-4 w-4 shrink-0 text-[#ff6a00]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleInputKeyDown}
                placeholder={isZh ? '输入关键词（如 ocr, qr, pin, auto_save, cli, theme）…' : 'Search guides, CLI flags, settings, shortcuts…'}
                className="w-full bg-transparent text-sm text-white placeholder-[#6f7489] outline-none"
              />
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded border border-white/10 px-1.5 py-0.5 font-mono text-[10px] text-[#8d92a8] hover:text-white cursor-pointer"
              >
                ESC
              </button>
            </div>

            <div className="max-h-[55vh] overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#777c90]">
                  {isZh ? '未找到匹配的文档条目' : 'No matching documentation pages'}
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const active = idx === activeIdx;
                  return (
                    <a
                      key={item.href}
                      href={item.href}
                      onMouseEnter={() => setActiveIdx(idx)}
                      className={`block rounded-lg px-3.5 py-2.5 transition ${
                        active
                          ? 'bg-[#2a211e] border border-[#ff6a00]/45'
                          : 'border border-transparent hover:bg-white/5'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-medium text-[#f3f4f8]">{item.title}</span>
                        <span className="rounded bg-white/6 px-2 py-0.5 font-mono text-[10px] text-[#9ca1b4]">
                          {item.section}
                        </span>
                      </div>
                      <p className="mt-0.5 line-clamp-1 text-xs text-[#9196ab]">{item.description}</p>
                    </a>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/8 bg-[#11131b] px-4 py-2 text-[11px] text-[#777c90]">
              <span>{isZh ? '↑↓ 选择 · Enter 跳转' : '↑↓ Navigate · Enter Open'}</span>
              <span className="font-mono text-[#ff6a00]">shotori docs</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
