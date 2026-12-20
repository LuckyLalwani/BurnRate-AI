import Link from 'next/link';
import { getImageProps } from 'next/image';
import brandIcon from '@/asset/icon.webp';
import MobileNavigation from './mobile-navigation';
import ThemeControl from './theme-control';

export function Brand({ priority = false, documentNavigation = false }: { priority?: boolean; documentNavigation?: boolean }) {
  const NavigationLink = documentNavigation ? 'a' : Link;
  const { props } = getImageProps({ src: brandIcon, width: 48, height: 48, alt: '', loading: priority ? 'eager' : 'lazy', fetchPriority: priority ? 'high' : undefined });
  // eslint-disable-next-line @next/next/no-img-element -- getImageProps supplies Next's optimized responsive image URLs without a client image component.
  return <NavigationLink prefetch={documentNavigation ? undefined : false} className="brand" href="/" aria-label="BurnRate by Meterline home"><span className="brand-mark"><img {...props} alt="" /></span><span className="brand-name">BurnRate <small>by Meterline</small></span></NavigationLink>;
}

export function SiteHeader({ active, documentNavigation = false }: { active?: 'calculator' | 'pricing' | 'faq'; documentNavigation?: boolean }) {
  const NavigationLink = documentNavigation ? 'a' : Link;
  return <header className="site-header">
    <Brand priority documentNavigation={documentNavigation} />
    <nav className="desktop-navigation" aria-label="Main navigation"><NavigationLink prefetch={documentNavigation ? undefined : false} href="/#toolkit">Toolkit</NavigationLink><NavigationLink prefetch={documentNavigation ? undefined : false} href="/calculator" aria-current={active === 'calculator' ? 'page' : undefined}>Calculator</NavigationLink><NavigationLink prefetch={documentNavigation ? undefined : false} href="/pricing" aria-current={active === 'pricing' ? 'page' : undefined}>Pricing</NavigationLink><NavigationLink prefetch={documentNavigation ? undefined : false} href="/faq" aria-current={active === 'faq' ? 'page' : undefined}>FAQ</NavigationLink></nav>
    <ThemeControl />
    <NavigationLink prefetch={documentNavigation ? undefined : false} className="header-cta" href="/calculator">Check my costs <span aria-hidden="true">↗</span></NavigationLink>
    <MobileNavigation active={active} documentNavigation={documentNavigation} />
  </header>;
}

export function SiteFooter({ documentNavigation = false }: { documentNavigation?: boolean } = {}) {
  const NavigationLink = documentNavigation ? 'a' : Link;
  return <footer className="site-footer">
    <div><Brand documentNavigation={documentNavigation} /><p>Know what intelligence costs.</p></div>
    <nav aria-label="Footer navigation"><NavigationLink prefetch={documentNavigation ? undefined : false} href="/calculator">Calculator</NavigationLink><NavigationLink prefetch={documentNavigation ? undefined : false} href="/pricing">Pricing</NavigationLink><NavigationLink prefetch={documentNavigation ? undefined : false} href="/faq">FAQ</NavigationLink></nav>
    <p className="footer-note">Built for the Meterline assignment · Estimates are illustrative.</p>
  </footer>;
}
