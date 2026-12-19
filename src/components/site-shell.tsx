import Link from 'next/link';
import Image from 'next/image';

export function Brand() {
  return <Link className="brand" href="/" aria-label="BurnRate AI home"><span className="brand-mark"><Image src="/brand.png" width={36} height={36} alt="" priority /></span><span>BurnRate AI</span></Link>;
}

export function SiteHeader() {
  return <header className="site-header">
    <Brand />
    <nav aria-label="Main navigation"><Link href="/#toolkit">Toolkit</Link><Link href="/calculator">Calculator</Link><Link href="/pricing">Pricing</Link><Link href="/faq">FAQ</Link></nav>
    <Link className="header-cta" href="/calculator">Get started <span aria-hidden="true">↗</span></Link>
  </header>;
}

export function SiteFooter() {
  return <footer className="site-footer">
    <div><Brand /><p>Independent estimates for LLM workloads.</p></div>
    <nav aria-label="Footer navigation"><Link href="/calculator">Calculator</Link><Link href="/pricing">Pricing</Link><Link href="/faq">FAQ</Link></nav>
    <p className="footer-note">Built for the Meterline assignment · Estimates are illustrative.</p>
  </footer>;
}
