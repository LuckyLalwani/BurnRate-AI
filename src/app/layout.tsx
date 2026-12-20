import type { ReactNode } from 'react';
import './globals.css';
import ScrollReveal from '@/components/landing-reveal';
import { themeInitialization } from '@/lib/theme';

export const metadata = {
  title: 'BurnRate by Meterline · Understand and reduce your AI costs',
  description: 'Describe your LLM workload and review the assumptions behind your cost estimate.',
};

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en" suppressHydrationWarning><head><script dangerouslySetInnerHTML={{ __html: themeInitialization }} /></head><body>{children}<ScrollReveal /></body></html>;
}
