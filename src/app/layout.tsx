import type { ReactNode } from 'react';
import './globals.css';

export const metadata = {
  title: 'Workload editor · BurnRate AI',
  description: 'Describe your LLM workload and review the assumptions behind your cost estimate.',
};

export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
