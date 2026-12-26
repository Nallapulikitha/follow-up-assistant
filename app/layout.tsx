import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'Nudge | Follow-up workspace', description: 'Keep track of what deserves your attention.' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
