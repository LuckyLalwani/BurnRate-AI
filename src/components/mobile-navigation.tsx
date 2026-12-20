'use client';

import Link from 'next/link';
import { useRef } from 'react';
import ThemeControl from './theme-control';

export default function MobileNavigation({ active, documentNavigation = false }: { active?: 'calculator' | 'pricing' | 'faq'; documentNavigation?: boolean }) {
  const NavigationLink = documentNavigation ? 'a' : Link;
  const menu = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);
  function close() { if (menu.current) menu.current.open = false; }
  return <details className="mobile-navigation" ref={menu} onKeyDown={event => {
    if (event.key === 'Escape') { close(); summary.current?.focus(); }
  }}><summary ref={summary} aria-label="Navigation menu"><span aria-hidden="true">☰</span></summary><nav aria-label="Mobile navigation"><NavigationLink prefetch={documentNavigation ? undefined : false} href="/" onClick={close}>Home</NavigationLink><NavigationLink prefetch={documentNavigation ? undefined : false} href="/#toolkit" onClick={close}>Toolkit</NavigationLink><NavigationLink prefetch={documentNavigation ? undefined : false} href="/calculator" aria-current={active === 'calculator' ? 'page' : undefined} onClick={close}>Calculator</NavigationLink><NavigationLink prefetch={documentNavigation ? undefined : false} href="/pricing" aria-current={active === 'pricing' ? 'page' : undefined} onClick={close}>Pricing</NavigationLink><NavigationLink prefetch={documentNavigation ? undefined : false} href="/faq" aria-current={active === 'faq' ? 'page' : undefined} onClick={close}>FAQ</NavigationLink><ThemeControl mobile /></nav></details>;
}
