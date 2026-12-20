'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const selector = '[data-scroll-reveal], .site-footer';

export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const observed = new WeakSet<Element>();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('scroll-revealed');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -32px 0px', threshold: 0 });

    function observe(element: Element) {
      if (observed.has(element) || element.classList.contains('scroll-revealed')) return;
      observed.add(element);
      observer.observe(element);
    }

    function observeTree(element: Element) {
      if (element.matches(selector)) observe(element);
      element.querySelectorAll(selector).forEach(observe);
    }

    const main = document.querySelector('main');
    if (main) observeTree(main);
    // Only the editor and local results add reveal targets after rendering.
    if (main && pathname !== '/calculator' && pathname !== '/results') {
      return () => observer.disconnect();
    }
    const changes = new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node instanceof Element && node.closest('main')) observeTree(node);
        }
      }
    });
    changes.observe(main ?? document.body, { childList: true, subtree: true });
    return () => { changes.disconnect(); observer.disconnect(); };
  }, [pathname]);

  return null;
}
