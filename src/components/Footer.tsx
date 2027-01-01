import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Facebook,
  Linkedin,
  Instagram,
  Mail,
  Phone,
  Check,
  Loader2,
  Moon,
  Sparkles,
} from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import toast from 'react-hot-toast';
import { db } from '../lib/firebase';
import { dispatchOwnerEmailAlert, escapeHtml } from '../lib/apiUtils';
import { CMS_MODULES, resolveCmsImage, splitSafeMultiline } from '../lib/cmsConfig';
import { usePageContent } from '../hooks/usePageContent';
import { useI18n } from '../lib/i18n';
import Logo from './Logo';
import oceanicGlassBackdrop from '../assets/images/oceanic_glass_backdrop_1796490682538.jpg';

export default function Footer() {
  const content = usePageContent('footer', CMS_MODULES.footer.defaultContent);
  const { t } = useI18n();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [isOceanGlass, setIsOceanGlass] = useState(false);

  const headlineLines = splitSafeMultiline(content.headline);
  const telHref = `tel:${content.phoneDisplay.replace(/\s+/g, '')}`;
  const backdropSrc = resolveCmsImage(content.backdropImage, oceanicGlassBackdrop);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast.error('Veuillez saisir une adresse e-mail valide.');
      return;
    }

    setSubmitting(true);
    try {
      const subscriberName = trimmed.split('@')[0].slice(0, 80) || 'Abonné Infolettre';
      const subscriberEmail = trimmed.slice(0, 180);

      await addDoc(collection(db, 'newsletter_subscribers'), {
        email: subscriberEmail.toLowerCase(),
        name: subscriberName,
        source: 'footer',
        status: 'active',
        createdAt: serverTimestamp(),
      });

      await addDoc(collection(db, 'messages'), {
        name: subscriberName,
        email: subscriberEmail,
        subject: 'Inscription conseils IT & actualités',
        message:
          "Demande d'inscription aux actualités réseau, Starlink et sécurité Infotech Pro Sn depuis le pied de page.",
        createdAt: serverTimestamp(),
        status: 'new',
      });

      try {
        await addDoc(collection(db, 'mail'), {
          to: 'infotechprosn@gmail.com',
          message: {
            subject: `Nouvelle inscription actualités : ${subscriberEmail}`,
            html: `<p>Nouvelle inscription aux actualités depuis le pied de page par <b>${escapeHtml(subscriberName)}</b> (${escapeHtml(subscriberEmail)}).</p>`,
          },
        });
      } catch (err) {
        console.error('Error saving mail backup:', err);
      }

      await dispatchOwnerEmailAlert({
        kind: 'newsletter',
        name: subscriberName,
        email: subscriberEmail,
        subject: 'Inscription conseils IT & actualités',
        content:
          "Nouvelle inscription depuis le formulaire du pied de page pour recevoir vos conseils IT et actualités.",
      });
      setSubscribed(true);
      setEmail('');
      toast.success('Inscription enregistrée avec succès.');
    } catch {
      toast.error("Impossible d'enregistrer votre e-mail pour le moment.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer
      className={`relative z-20 overflow-hidden border-t transition-colors duration-500 ${
        isOceanGlass
          ? 'bg-[#091b38] border-sky-200/20 text-slate-200'
          : 'bg-[#050811] border-white/12 text-slate-300'
      }`}
    >
      {/* Subtle refractive backdrop behind the frosted glass footer panels */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <img
          src={backdropSrc}
          alt=""
          aria-hidden="true"
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover object-bottom transition-opacity duration-500 ${
            isOceanGlass ? 'opacity-60' : 'opacity-35'
          }`}
        />
        <div
          className={`absolute inset-0 transition-colors duration-500 ${
            isOceanGlass
              ? 'bg-gradient-to-br from-[#0d2750]/70 via-[#091d3e]/75 to-[#061226]/88'
              : 'bg-gradient-to-br from-[#060b16]/85 via-[#070f20]/88 to-[#04070f]/95'
          }`}
        />
        {/* Soft warm-horizon and cyan ambient blooms to give glass panels luminous depth */}
        <div
          className={`absolute -bottom-24 -left-20 w-[460px] h-[320px] rounded-full blur-3xl transition-opacity duration-500 ${
            isOceanGlass
              ? 'bg-[radial-gradient(circle,rgba(56,189,248,0.32)_0%,transparent_70%)] opacity-100'
              : 'bg-[radial-gradient(circle,rgba(56,189,248,0.18)_0%,transparent_70%)] opacity-85'
          }`}
        />
        <div
          className={`absolute -top-20 right-[12%] w-[420px] h-[280px] rounded-full blur-3xl transition-opacity duration-500 ${
            isOceanGlass
              ? 'bg-[radial-gradient(circle,rgba(20,184,166,0.28)_0%,transparent_70%)] opacity-100'
              : 'bg-[radial-gradient(circle,rgba(37,99,235,0.2)_0%,transparent_70%)] opacity-80'
          }`}
        />
      </div>

      {/* Main Panoramic Glass Footer Body */}
      <div className="container relative z-10 py-12 md:py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-start">
          {/* LEFT COLUMN: Brand Lockup + Editorial Statement + Integrated Pill Email Bar */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-3 w-fit group mb-5"
            >
              <Logo
                showText={false}
                className="opacity-95 group-hover:scale-105 transition-transform"
                svgClassName="w-9 h-9"
              />
              <span className="text-base font-bold tracking-tight text-white">
                {content.brandName}
              </span>
            </Link>

            <h2 className="text-2xl sm:text-[1.9rem] font-extrabold text-white tracking-tight leading-[1.16] mb-6 max-w-sm">
              {headlineLines.map((line, i) => (
                <React.Fragment key={i}>
                  {line}
                  {i < headlineLines.length - 1 && <br />}
                </React.Fragment>
              ))}
            </h2>

            <form
              onSubmit={handleSubscribe}
              className={`w-full max-w-md rounded-full p-1.5 flex items-center gap-2 backdrop-blur-xl border transition-colors duration-300 ${
                isOceanGlass
                  ? 'bg-white/[0.14] border-white/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.35),0_12px_30px_-10px_rgba(2,6,23,0.45)]'
                  : 'bg-white/[0.08] border-white/18 shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_12px_30px_-10px_rgba(2,6,23,0.6)]'
              }`}
            >
              <label htmlFor="footer-email" className="sr-only">
                Votre adresse e-mail professionnelle
              </label>
              <input
                id="footer-email"
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (subscribed) setSubscribed(false);
                }}
                placeholder={content.emailPlaceholder}
                className="flex-1 min-w-0 bg-transparent px-4 py-2 text-sm text-white placeholder:text-slate-300/70 focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2.5 rounded-full bg-[#050811] hover:bg-sky-300 hover:text-slate-950 text-white text-xs font-bold tracking-wide transition-colors cursor-pointer whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 border border-white/15 disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    <span>{t('footer.subscribing')}</span>
                  </>
                ) : subscribed ? (
                  <>
                    <Check size={13} className="text-emerald-400" />
                    <span>OK</span>
                  </>
                ) : (
                  <span>{t('footer.subscribe')}</span>
                )}
              </button>
            </form>

            <p className="text-[11px] text-slate-300/70 mt-3 leading-relaxed">
              {content.newsletterNote}
            </p>
          </div>

          {/* RIGHT COLUMN: Nested Frosted Glass Multi-Column Directory Box */}
          <div className="lg:col-span-7">
            <div
              className={`relative rounded-[1.6rem] p-6 sm:p-7 backdrop-blur-2xl border overflow-hidden transition-colors duration-300 ${
                isOceanGlass
                  ? 'bg-gradient-to-br from-white/[0.17] via-white/[0.09] to-sky-950/35 border-white/28 shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_24px_56px_-18px_rgba(2,6,23,0.65)]'
                  : 'bg-gradient-to-br from-white/[0.11] via-white/[0.05] to-[#040710]/70 border-white/16 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_24px_56px_-18px_rgba(2,6,23,0.75)]'
              }`}
            >
              {/* Top specular glass lip */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-white/45 to-transparent"
              />

              <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-7 sm:gap-5">
                {/* Column 1: Services */}
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-300/65 mb-3.5">
                    Services
                  </p>
                  <ul className="space-y-2.5 text-xs font-medium text-slate-200/90">
                    <li>
                      <Link to="/services" className="hover:text-sky-300 transition-colors">
                        Starlink Pro
                      </Link>
                    </li>
                    <li>
                      <Link to="/services" className="hover:text-sky-300 transition-colors">
                        Vidéosurveillance
                      </Link>
                    </li>
                    <li>
                      <Link to="/services" className="hover:text-sky-300 transition-colors">
                        Logiciels &amp; Web
                      </Link>
                    </li>
                    <li>
                      <Link to="/streaming" className="hover:text-sky-300 transition-colors">
                        Broadcast &amp; VoIP
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/services#simulateur-devis"
                        className="hover:text-sky-300 transition-colors"
                      >
                        Simulateur Devis
                      </Link>
                    </li>
                  </ul>
                </div>

                {/* Column 2: Entreprise */}
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-300/65 mb-3.5">
                    Entreprise
                  </p>
                  <ul className="space-y-2.5 text-xs font-medium text-slate-200/90">
                    <li>
                      <Link to="/" className="hover:text-sky-300 transition-colors">
                        Accueil
                      </Link>
                    </li>
                    <li>
                      <Link to="/about" className="hover:text-sky-300 transition-colors">
                        À Propos
                      </Link>
                    </li>
                    <li>
                      <Link
                        to="/streaming"
                        className="inline-flex items-center gap-1.5 hover:text-sky-300 transition-colors"
                      >
                        <span>Streaming</span>
                        <span className="px-1.5 py-0.5 rounded bg-emerald-500/25 border border-emerald-400/35 text-[10px] font-bold text-emerald-200 leading-none">
                          Live
                        </span>
                      </Link>
                    </li>
                    <li>
                      <Link to="/contact" className="hover:text-sky-300 transition-colors">
                        Contact
                      </Link>
                    </li>
                  </ul>
                </div>

                {/* Column 3: Zones */}
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-300/65 mb-3.5">
                    Zones
                  </p>
                  <ul className="space-y-2.5 text-xs font-medium text-slate-200/90">
                    <li>
                      <Link to="/contact" className="hover:text-sky-300 transition-colors">
                        Saly Portudal
                      </Link>
                    </li>
                    <li>
                      <Link to="/contact" className="hover:text-sky-300 transition-colors">
                        Mbour &amp; Somone
                      </Link>
                    </li>
                    <li>
                      <Link to="/contact" className="hover:text-sky-300 transition-colors">
                        Ngaparou
                      </Link>
                    </li>
                    <li>
                      <Link to="/contact" className="hover:text-sky-300 transition-colors">
                        Dakar Plateau
                      </Link>
                    </li>
                  </ul>
                </div>

                {/* Column 4: Accès & Direct */}
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-300/65 mb-3.5">
                    Accès
                  </p>
                  <ul className="space-y-2.5 text-xs font-medium text-slate-200/90">
                    <li>
                      <Link to="/rendez-vous" className="hover:text-sky-300 transition-colors font-semibold text-emerald-200">
                        Réserver un audit
                      </Link>
                    </li>
                    <li>
                      <Link to="/suivi" className="hover:text-sky-300 transition-colors font-semibold text-sky-200">
                        {t('footer.trackLink')}
                      </Link>
                    </li>
                    <li>
                      <Link to="/admin" className="hover:text-sky-300 transition-colors">
                        {t('footer.adminLink')}
                      </Link>
                    </li>
                    <li>
                      <a
                        href={content.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-emerald-300 transition-colors"
                      >
                        WhatsApp Direct
                      </a>
                    </li>
                    <li>
                      <a
                        href={telHref}
                        className="hover:text-sky-300 transition-colors tabular-nums"
                      >
                        {content.phoneDisplay}
                      </a>
                    </li>
                    <li>
                      <a
                        href={`mailto:${content.emailDisplay}`}
                        className="hover:text-sky-300 transition-colors"
                      >
                        Assistance E-mail
                      </a>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM UTILITY BAR */}
        <div className="mt-10 pt-6 border-t border-white/12 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-3 text-xs text-slate-300/80">
            <span className="font-semibold text-white">
              &copy; {new Date().getFullYear()} {content.brandName}
            </span>
            <span className="text-white/25" aria-hidden="true">
              ·
            </span>
            <span>{content.locationLabel}</span>
          </div>

          <div className="flex items-center gap-3">
            {/* Compact Frosted Glass Social & Contact Pill */}
            <div className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/[0.08] backdrop-blur-xl border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]">
              <a
                href={content.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="w-7 h-7 rounded-full flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/12 transition-colors"
              >
                <Facebook size={14} />
              </a>
              <a
                href={content.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn"
                className="w-7 h-7 rounded-full flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/12 transition-colors"
              >
                <Linkedin size={14} />
              </a>
              <a
                href={content.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                className="w-7 h-7 rounded-full flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/12 transition-colors"
              >
                <Instagram size={14} />
              </a>
              <a
                href={`mailto:${content.emailDisplay}`}
                aria-label="Envoyer un e-mail"
                className="w-7 h-7 rounded-full flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/12 transition-colors"
              >
                <Mail size={14} />
              </a>
              <a
                href={telHref}
                aria-label={`Appeler ${content.brandName}`}
                className="w-7 h-7 rounded-full flex items-center justify-center text-slate-300 hover:text-white hover:bg-white/12 transition-colors"
              >
                <Phone size={14} />
              </a>
            </div>

            {/* Frosted Glass Atmosphere Switch (inspired by reference toggle) */}
            <button
              type="button"
              role="switch"
              aria-checked={isOceanGlass}
              aria-label="Basculer l'ambiance du pied de page"
              onClick={() => setIsOceanGlass((prev) => !prev)}
              className="inline-flex items-center gap-2 pl-3 pr-1.5 py-1.5 rounded-full bg-white/[0.08] hover:bg-white/[0.14] backdrop-blur-xl border border-white/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] text-[11px] font-semibold text-slate-200 transition-colors cursor-pointer"
            >
              <span>{isOceanGlass ? 'Océan' : 'Nocturne'}</span>
              <span
                className={`w-6 h-5 rounded-full flex items-center justify-center transition-colors ${
                  isOceanGlass
                    ? 'bg-sky-400 text-slate-950'
                    : 'bg-white/20 text-white'
                }`}
              >
                {isOceanGlass ? <Sparkles size={11} /> : <Moon size={11} />}
              </span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
