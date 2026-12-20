import Link from 'next/link';
import { faq } from '@/lib/faq';
import { SiteHeader, SiteFooter } from '@/components/site-shell';

export const metadata = { title: 'FAQ · BurnRate by Meterline' };

export default function FAQPage() {
  return <><SiteHeader active="faq" /><main><section className="subpage-heading"><h1>Frequently asked questions</h1><p className="intro">How estimates work, what gets stored and how to share your results.</p></section><section className="faq faq-full">{faq.map(([question, answer]) => <details data-scroll-reveal key={question}><summary>{question}</summary><p>{answer}</p></details>)}</section><section data-scroll-reveal className="conversion-panel"><h2>Put your own workload to the test.</h2><Link className="hero-action" href="/calculator">Check my AI bill ↗</Link></section><SiteFooter /></main></>;
}
