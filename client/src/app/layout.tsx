import React from 'react';
import type { Metadata } from 'next';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: 'UrbanMate // Sovereign Collegiate Relocation Society',
  description:
    'The premier collegiate relocation society. Sovereign verified estates, student concierge, curated campus dining, and private transit guidance.',
  keywords: [
    'luxury student accommodation',
    'verified college residence',
    'student PG Bengaluru',
    'collegiate relocation society',
    'university transit guide',
    'student butler concierge',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen bg-[#FAF8F5] text-[#0C1E36] antialiased selection:bg-[#C5A059] selection:text-white">
        {children}
      </body>
    </html>
  );
}
