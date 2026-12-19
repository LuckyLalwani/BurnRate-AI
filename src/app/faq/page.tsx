import Link from 'next/link';
import { faq } from '@/lib/faq';
import { SiteHeader, SiteFooter } from '@/components/site-shell';

export const metadata = { title: 'FAQ · BurnRate AI' };

export default function FAQPage() {
  return <main><SiteHeader /><section className="subpage-heading"><h1>Frequently asked questions</h1><p className="intro">Everything you need to know about calculating and sharing LLM cost estimates.</p></section><section className="faq faq-full">{faq.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</section><section className="conversion-panel"><h2>Ready to check your costs?</h2><Link className="hero-action" href="/calculator">Open calculator ↗</Link></section><SiteFooter /></main>;
}
