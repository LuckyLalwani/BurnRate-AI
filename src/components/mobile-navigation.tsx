'use client';

import Link from 'next/link';
import { useRef } from 'react';

export default function MobileNavigation({ active }: { active?: 'calculator' | 'pricing' | 'faq' }) {
  const menu = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);
  function close() { if (menu.current) menu.current.open = false; }
  return <details className="mobile-navigation" ref={menu} onKeyDown={event => {
    if (event.key === 'Escape') { close(); summary.current?.focus(); }
  }}><summary ref={summary} aria-label="Navigation menu"><span aria-hidden="true">☰</span></summary><nav aria-label="Mobile navigation"><Link prefetch={false} href="/" onClick={close}>Home</Link><Link prefetch={false} href="/#toolkit" onClick={close}>Toolkit</Link><Link prefetch={false} href="/calculator" aria-current={active === 'calculator' ? 'page' : undefined} onClick={close}>Calculator</Link><Link prefetch={false} href="/pricing" aria-current={active === 'pricing' ? 'page' : undefined} onClick={close}>Pricing</Link><Link prefetch={false} href="/faq" aria-current={active === 'faq' ? 'page' : undefined} onClick={close}>FAQ</Link></nav></details>;
}
