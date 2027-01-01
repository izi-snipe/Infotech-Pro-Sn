/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { useEffect, Suspense, lazy } from 'react';
import { HelmetProvider } from 'react-helmet-async';
import { I18nProvider } from './lib/i18n';
import Layout from './components/Layout';
import DynamicSEO from './components/DynamicSEO';

const Home = lazy(() => import('./pages/Home'));
const Services = lazy(() => import('./pages/Services'));
const About = lazy(() => import('./pages/About'));
const Streaming = lazy(() => import('./pages/Streaming'));
const Contact = lazy(() => import('./pages/Contact'));
const TrackQuote = lazy(() => import('./pages/TrackQuote'));
const Admin = lazy(() => import('./pages/Admin'));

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
            <Suspense fallback={
              <div className="flex items-center justify-center min-h-[60vh]">
                <div className="w-10 h-10 border-4 border-navy/20 border-t-accent rounded-full animate-spin"></div>
              </div>
            }>
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/services" element={<Services />} />
                <Route path="/about" element={<About />} />
                <Route path="/streaming" element={<Streaming />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/suivi" element={<TrackQuote />} />
                <Route path="/admin" element={<Admin />} />
              </Routes>
            </Suspense>
          </Layout>
        </Router>
      </I18nProvider>
    </HelmetProvider>
  );
}
