import type { Metadata } from 'next';
import './styles.css';
export const metadata: Metadata = { title: 'Niugini Digital Trends AI-OS', description: 'AI-powered digital agency command centre' };
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) { return <html lang="en"><body>{children}</body></html>; }
