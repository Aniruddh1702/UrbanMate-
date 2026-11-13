import React from 'react';
import type { Metadata } from 'next';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: 'UrbanMate — Your Buddy in Every New City',
  description:
    'Dedicated college student relocation companion. Zero brokerage, campus-proximity verified PGs & hostels, trusted daily services, transit guides, and an AI buddy.',
  keywords: [
    'student accommodation',
    'PG near college',
    'hostel finder',
    'student relocation India',
    'college transit guide',
    'student mess tiffin',
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className="min-h-screen bg-[#FBF9F5] text-[#1A1A1A] antialiased selection:bg-[#0D4744] selection:text-white">
        {children}
      </body>
    </html>
  );
}

