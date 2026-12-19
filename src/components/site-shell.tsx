import Link from 'next/link';
import Image from 'next/image';
import brandIcon from '@/asset/icon.webp';

export function Brand({ priority = false }: { priority?: boolean }) {
  return <Link className="brand" href="/" aria-label="BurnRate AI home"><span className="brand-mark"><Image src={brandIcon} width={48} height={48} alt="" priority={priority} /></span><span>BurnRate AI</span></Link>;
}

export function SiteHeader({ active }: { active?: 'calculator' | 'pricing' | 'faq' }) {
  return <header className="site-header">
    <Brand priority />
    <nav aria-label="Main navigation"><Link href="/#toolkit">Toolkit</Link><Link href="/calculator" aria-current={active === 'calculator' ? 'page' : undefined}>Calculator</Link><Link href="/pricing" aria-current={active === 'pricing' ? 'page' : undefined}>Pricing</Link><Link href="/faq" aria-current={active === 'faq' ? 'page' : undefined}>FAQ</Link></nav>
    <Link className="header-cta" href="/calculator">Check my costs <span aria-hidden="true">↗</span></Link>
  </header>;
}

export function SiteFooter() {
  return <footer className="site-footer">
    <div><Brand /><p>Know what intelligence costs.</p></div>
    <nav aria-label="Footer navigation"><Link href="/calculator">Calculator</Link><Link href="/pricing">Pricing</Link><Link href="/faq">FAQ</Link></nav>
    <p className="footer-note">Built for the Meterline assignment · Estimates are illustrative.</p>
  </footer>;
}
