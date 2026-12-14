import { GeistSans } from 'geist/font/sans';
import './style.css';

export const metadata = {
  title: 'Try a signup check · Maskbreak',
  description: 'Run a sample signup through the Maskbreak sandbox in a Next.js app.',
  robots: { index:false, follow:false },
  referrer: 'no-referrer'
};

export default function Layout({children}) {
  return <html lang="en"><body className={GeistSans.className}>{children}</body></html>;
}
