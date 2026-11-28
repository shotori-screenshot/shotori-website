const zh = document.documentElement.lang.startsWith('zh');
const article = document.querySelector<HTMLElement>('.docs-prose');

for (const pre of article?.querySelectorAll('pre.astro-code') ?? []) {
  const code = pre.querySelector('code');
  if (!code) continue;

  // Keep the button outside the scrollable code and out of native text selections.
  const frame = document.createElement('div');
  frame.className = 'code-frame';
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.setAttribute('aria-live', 'polite');
  const label = zh ? '复制' : 'Copy';
  copy.textContent = label;
  let timer: number;
  copy.addEventListener('click', async () => {
    clearTimeout(timer);
    try {
      await navigator.clipboard.writeText(code.textContent ?? '');
      copy.textContent = zh ? '已复制' : 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection?.removeAllRanges();
      selection?.addRange(range);
      copy.textContent = zh ? '请手动复制' : 'Copy manually';
    }
    timer = window.setTimeout(() => { copy.textContent = label; }, 1800);
  });
  pre.before(frame);
  frame.append(pre, copy);
}

const mobile = document.querySelector('.mobile-index');
function closeMenu(restoreFocus = false) {
  const open = mobile?.querySelector<HTMLDetailsElement>('details[open]');
  if (!open) return;
  open.open = false;
  if (restoreFocus) open.querySelector('summary')?.focus();
}

document.addEventListener('click', event => {
  if (event.target instanceof Element && !event.target.closest('.mobile-index summary')) closeMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeMenu(true);
});
document.addEventListener('focusin', event => {
  if (event.target instanceof Node && !mobile?.contains(event.target)) closeMenu();
});

const links = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-section]'));
const sections = Array.from(article?.querySelectorAll<HTMLElement>('h2[id], h3[id]') ?? []);
// Scroll only the sidebar. scrollIntoView() can also displace the article.
function revealInSidebar(link: Element | null) {
  const aside = link?.closest('aside');
  if (!link || !aside?.clientHeight) return;
  const item = link.getBoundingClientRect();
  const bounds = aside.getBoundingClientRect();
  if (item.top < bounds.top) aside.scrollTop += item.top - bounds.top - 4;
  else if (item.bottom > bounds.bottom) aside.scrollTop += item.bottom - bounds.bottom + 4;
}

function revealCurrentPage() {
  revealInSidebar(document.querySelector('aside [aria-current="page"]'));
}

let current = '';
function updateOutline() {
  if (!sections.length) return;
  const offset = parseFloat(getComputedStyle(sections[0]).scrollMarginTop) + 2;
  const end = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 1;
  const section = end ? sections.at(-1) : sections.findLast(h => h.getBoundingClientRect().top <= offset);
  const id = (section ?? sections[0]).id;
  if (current === id) return;
  current = id;
  for (const link of links) {
    if (link.dataset.section === id) {
      link.setAttribute('aria-current', 'location');
      revealInSidebar(link);
    } else link.removeAttribute('aria-current');
  }
}

updateOutline();
revealCurrentPage();
window.addEventListener('load', revealCurrentPage);
window.addEventListener('resize', revealCurrentPage);
window.addEventListener('scroll', updateOutline, { passive: true });
window.addEventListener('resize', updateOutline);
window.addEventListener('load', updateOutline);
