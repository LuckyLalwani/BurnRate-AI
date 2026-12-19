import CalculatorEntry from '@/components/calculator-entry';
import { SiteHeader, SiteFooter } from '@/components/site-shell';

export const metadata = { title: 'Calculator · BurnRate AI', description: 'Analyze your LLM usage and compare cost optimization strategies.' };

export default function CalculatorPage() {
  return <main><SiteHeader active="calculator" /><CalculatorEntry /><SiteFooter /></main>;
}
