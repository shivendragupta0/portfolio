import { Poppins } from 'next/font/google';
import './globals.css';
import { getContent } from '../lib/store';

const poppins = Poppins({ subsets: ['latin'], weight: ['300', '400', '500', '600', '700', '800'], display: 'swap' });

export async function generateMetadata() {
  const { profile, about } = await getContent();
  return {
    title: `${profile.name} | ${profile.titleLine1} ${profile.titleLine2}`,
    description: about.text.slice(0, 160),
  };
}

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={poppins.className}>{children}</body>
    </html>
  );
}
