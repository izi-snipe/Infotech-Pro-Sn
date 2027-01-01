import React from 'react';
import { useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import WhatsAppButton from './WhatsAppButton';
import { Toaster } from 'react-hot-toast';

export default function Layout({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith('/admin');

  if (isAdminRoute) {
    return (
      <div className="relative min-h-screen flex flex-col">
        <Toaster position="top-center" />
        <main className="relative flex-grow">{children}</main>
      </div>
    );
  }

  return (
    <div className="relative flex flex-col min-h-screen">
      <Toaster position="top-center" />
      <Header />
      <main className="relative flex-grow">
        {children}
      </main>
      <Footer />
      <WhatsAppButton />
    </div>
  );
}
