import Link from 'next/link';
import Image from 'next/image';
import brandIcon from '@/asset/icon.webp';

export function Brand({ priority = false }: { priority?: boolean }) {
  return <Link prefetch={false} className="brand" href="/" aria-label="BurnRate by Meterline home"><span className="brand-mark"><Image src={brandIcon} width={48} height={48} alt="" priority={priority} /></span><span className="brand-name">BurnRate <small>by Meterline</small></span></Link>;
}

export function SiteHeader({ active }: { active?: 'calculator' | 'pricing' | 'faq' }) {
  return <header className="site-header">
    <Brand priority />
    <nav className="desktop-navigation" aria-label="Main navigation"><Link prefetch={false} href="/#toolkit">Toolkit</Link><Link prefetch={false} href="/calculator" aria-current={active === 'calculator' ? 'page' : undefined}>Calculator</Link><Link prefetch={false} href="/pricing" aria-current={active === 'pricing' ? 'page' : undefined}>Pricing</Link><Link prefetch={false} href="/faq" aria-current={active === 'faq' ? 'page' : undefined}>FAQ</Link></nav>
    <Link prefetch={false} className="header-cta" href="/calculator">Check my costs <span aria-hidden="true">↗</span></Link>
    <details className="mobile-navigation"><summary aria-label="Open navigation menu"><span aria-hidden="true">☰</span></summary><nav aria-label="Mobile navigation"><Link prefetch={false} href="/">Home</Link><Link prefetch={false} href="/#toolkit">Toolkit</Link><Link prefetch={false} href="/calculator">Calculator</Link><Link prefetch={false} href="/pricing">Pricing</Link><Link prefetch={false} href="/faq">FAQ</Link></nav></details>
  </header>;
}

export function SiteFooter() {
  return <footer className="site-footer">
    <div><Brand /><p>Know what intelligence costs.</p></div>
    <nav aria-label="Footer navigation"><Link prefetch={false} href="/calculator">Calculator</Link><Link prefetch={false} href="/pricing">Pricing</Link><Link prefetch={false} href="/faq">FAQ</Link></nav>
    <p className="footer-note">Built for the Meterline assignment · Estimates are illustrative.</p>
  </footer>;
}
