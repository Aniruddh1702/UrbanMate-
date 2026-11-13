import React from 'react';
import type { Metadata } from 'next';
import '../styles/globals.css';

export const metadata: Metadata = {
  title: 'UrbanMate // Student Relocation & City Operations OS',
  description:
    'High-performance student relocation and city operations platform. Zero brokerage, campus-proximity residences, transit matrix, and verified local utility infrastructure.',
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
    <html lang="en" className="dark scroll-smooth">
      <body className="min-h-screen bg-[#090A0D] text-[#F1F5F9] antialiased selection:bg-[#3B82F6] selection:text-white">
        {children}
      </body>
    </html>
  );
}
