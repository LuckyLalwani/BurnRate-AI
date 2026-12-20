import CalculatorEntry from '@/components/calculator-entry';
import { SiteHeader, SiteFooter } from '@/components/site-shell';

export const metadata = { title: 'Calculator · BurnRate by Meterline', description: 'Analyze your LLM usage and compare cost optimization strategies.' };

export default function CalculatorPage() {
  return <><SiteHeader active="calculator" /><main className="calculator-main"><CalculatorEntry /><SiteFooter /></main></>;
}
