'use client';

import { useEffect } from 'react';

export default function LandingReveal() {
  useEffect(() => {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const sections = document.querySelectorAll('.landing-main [data-scroll-reveal], .landing-main .site-footer');
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('scroll-revealed');
        observer.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -32px 0px', threshold: 0 });

    sections.forEach(section => observer.observe(section));
    return () => observer.disconnect();
  }, []);

  return null;
}
