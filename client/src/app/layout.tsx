import type { Metadata } from 'next';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: 'UrbanMate — Student Relocation & City Discovery',
  description:
    'The premier student lifestyle and city discovery platform. Curated student housing, verified campus transit, daily student essentials, and your intelligent AI companion.',
  keywords: [
    'student accommodation',
    'student PG Bengaluru',
    'campus transit guide',
    'student tiffin delivery',
    'student life assistant',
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
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,300..700;1,6..72,400&family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-sand-100 text-ink antialiased selection:bg-terracotta-100 selection:text-terracotta-700">
        {children}
      </body>
    </html>
  );
}
