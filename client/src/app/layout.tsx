import React from 'react';
import type { Metadata } from 'next';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: 'UrbanMate // Sovereign Student Relocation & University Society',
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
    <html lang="en" className="dark scroll-smooth">
      <body className="min-h-screen bg-[#060910] text-[#F8F6F2] antialiased selection:bg-[#D4AF37] selection:text-[#070A10]">
        {children}
      </body>
    </html>
  );
}
