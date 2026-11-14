import type { Metadata } from 'next';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: 'UrbanMate — Student Relocation & City Discovery Platform',
  description:
    'The premier student lifestyle and city discovery application. Futuristic, friendly, and verified student accommodations, campus transit networks, and daily essentials.',
  keywords: [
    'student accommodation',
    'student PG Bengaluru',
    'campus transit guide',
    'student life assistant',
    'Christ University hostels',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased text-navyText selection:bg-skyBrand-200 selection:text-skyBrand-900">
        {children}
      </body>
    </html>
  );
}
