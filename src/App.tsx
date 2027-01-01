/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import React, { ErrorInfo, ReactNode, useEffect } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { I18nProvider } from './lib/i18n';
import Layout from './components/Layout';
import DynamicSEO from './components/DynamicSEO';
import Home from './pages/Home';
import Services from './pages/Services';
import About from './pages/About';
import Streaming from './pages/Streaming';
import Contact from './pages/Contact';
import TrackQuote from './pages/TrackQuote';
import Booking from './pages/Booking';
import Admin from './pages/Admin';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class RouteErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  declare props: Readonly<ErrorBoundaryProps>;
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Route rendering error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-[60vh] flex flex-col items-center justify-center px-6 text-center text-slate-100">
          <p className="text-lg font-bold mb-2">Une erreur de chargement est survenue.</p>
          <p className="text-sm text-slate-300 mb-5">
            Rechargez la page pour récupérer la dernière version de l&apos;application.
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="px-5 py-2.5 rounded-full bg-white text-slate-950 font-semibold text-sm cursor-pointer"
          >
            Recharger la page
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <HelmetProvider>
      <I18nProvider>
        <Router>
          <DynamicSEO />
          <ScrollToTop />
          <Layout>
            <RouteErrorBoundary>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/services" element={<Services />} />
                <Route path="/about" element={<About />} />
                <Route path="/streaming" element={<Streaming />} />
                <Route path="/rendez-vous" element={<Booking />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/suivi" element={<TrackQuote />} />
                <Route path="/admin" element={<Admin />} />
              </Routes>
            </RouteErrorBoundary>
          </Layout>
        </Router>
      </I18nProvider>
    </HelmetProvider>
  );
}
