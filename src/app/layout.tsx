import type { ReactNode } from 'react';
import './globals.css';

export const metadata = {
  title: 'BurnRate by Meterline · Understand and reduce your AI costs',
  description: 'Describe your LLM workload and review the assumptions behind your cost estimate.',
};

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
