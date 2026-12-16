import './globals.css';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Inkwell — outbound email desk',
  description: 'Write, personalize and send. Your list, your machine.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en"><body>{children}</body></html>
  );
}
