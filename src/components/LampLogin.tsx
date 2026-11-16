import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowUpRight, Eye, EyeOff, Loader2 } from 'lucide-react';
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from 'firebase/auth';
import toast from 'react-hot-toast';
import { auth } from '../lib/firebase';

interface LampLoginProps {
  onGoogleLogin: () => Promise<void> | void;
  externalError?: string;
  onClearError?: () => void;
}

export default function LampLogin({
  onGoogleLogin,
  externalError = '',
  onClearError,
}: LampLoginProps) {
  const [isLit, setIsLit] = useState(false);
  const [pullCount, setPullCount] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [localError, setLocalError] = useState('');
  const [resetSent, setResetSent] = useState(false);

  // If an external auth error arrives, keep the lamp lit so the user sees the message
  useEffect(() => {
    if (externalError) {
      setIsLit(true);
    }
  }, [externalError]);

  const activeError = externalError || localError;

  const handleToggleLamp = () => {
    setPullCount((c) => c + 1);
    setIsLit((prev) => !prev);
  };

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    setResetSent(false);
    onClearError?.();

    if (!email.trim() || !password) {
      setLocalError('Veuillez saisir votre adresse e-mail et votre mot de passe.');
      return;
    }

    setIsSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err: any) {
      const code = err?.code || '';
      if (
        code === 'auth/invalid-credential' ||
        code === 'auth/wrong-password' ||
        code === 'auth/user-not-found'
      ) {
        setLocalError('Identifiants incorrects. Vérifiez votre e-mail ou utilisez Google.');
      } else if (code === 'auth/operation-not-allowed') {
        setLocalError(
          "La connexion par mot de passe n'est pas activée sur Firebase. Utilisez le bouton Google ci-dessous."
        );
      } else if (code === 'auth/too-many-requests') {
        setLocalError('Trop de tentatives. Veuillez réessayer dans quelques instants.');
      } else {
        setLocalError(`Erreur de connexion : ${err?.message || 'Veuillez réessayer.'}`);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = async () => {
    setLocalError('');
    setResetSent(false);
    onClearError?.();

    if (!email.trim()) {
      setLocalError("Entrez d'abord votre adresse e-mail pour recevoir le lien de réinitialisation.");
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email.trim());
      setResetSent(true);
      toast.success('E-mail de réinitialisation envoyé');
    } catch (err: any) {
      setLocalError(
        err?.code === 'auth/user-not-found'
          ? 'Aucun compte trouvé avec cette adresse e-mail.'
          : 'Impossible d’envoyer le lien pour le moment.'
      );
    }
  };

  return (
    <div
      className="relative min-h-screen w-full overflow-hidden flex flex-col justify-between transition-colors duration-700"
      style={{
        background: isLit
          ? 'radial-gradient(circle at 32% 38%, #2a2114 0%, #14110e 42%, #09090c 100%)'
          : 'radial-gradient(circle at 50% 42%, #131318 0%, #09090c 70%, #050507 100%)',
      }}
    >
      {/* Top Bar */}
      <div className="relative z-20 flex items-center justify-between px-6 md:px-10 pt-6">
        <span className="text-xs font-semibold uppercase tracking-[0.22em] text-stone-400/80">
          Infotech Pro Sn · Admin
        </span>
        <Link
          to="/"
          className="text-xs font-medium text-stone-400 hover:text-amber-200 transition-colors inline-flex items-center gap-1.5"
        >
          <span>Retour au site</span>
          <ArrowUpRight size={14} />
        </Link>
      </div>

      {/* Prompt Header */}
      <div className="relative z-20 text-center px-4 pt-4">
        <p className="text-[11px] sm:text-xs font-medium uppercase tracking-[0.28em] text-amber-200/70 transition-opacity duration-500">
          {isLit
            ? 'Cliquez sur la lampe pour éteindre'
            : 'Cliquez sur la lampe ou tirez le cordon pour vous connecter'}
        </p>
      </div>

      {/* Interactive Stage: Lamp + Smoothly Revealed Form */}
      <div className="relative z-10 flex-1 flex items-center justify-center px-6 py-8">
        <motion.div
          layout
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-4xl flex flex-col lg:flex-row items-center justify-center gap-10 lg:gap-16"
        >
          {/* STANDING LAMP BUTTON */}
          <motion.div
            layout
            transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-col items-center select-none shrink-0"
          >
            <button
              type="button"
              onClick={handleToggleLamp}
              aria-pressed={isLit}
              aria-label={
                isLit
                  ? 'Éteindre la lampe et masquer le formulaire de connexion'
                  : 'Allumer la lampe et afficher le formulaire de connexion'
              }
              className="group relative w-[270px] sm:w-[310px] h-[360px] sm:h-[400px] flex flex-col items-center justify-end cursor-pointer focus:outline-none"
            >
              {/* Warm Conical Light Beam (Visible when lit) */}
              <motion.div
                initial={false}
                animate={{
                  opacity: isLit ? 1 : 0,
                  scaleY: isLit ? 1 : 0.72,
                }}
                transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  transformOrigin: '50% 0%',
                  clipPath: 'polygon(34% 0%, 66% 0%, 100% 100%, 0% 100%)',
                  background:
                    'linear-gradient(180deg, rgba(255, 232, 175, 0.56) 0%, rgba(245, 198, 110, 0.24) 48%, rgba(217, 155, 62, 0.04) 86%, transparent 100%)',
                }}
                className="pointer-events-none absolute top-[94px] sm:top-[102px] inset-x-0 bottom-5"
              />

              {/* Soft Ambient Bloom Behind Shade */}
              <motion.div
                initial={false}
                animate={{
                  opacity: isLit ? 0.85 : 0.14,
                  scale: isLit ? 1.15 : 0.9,
                }}
                transition={{ duration: 0.55 }}
                className="pointer-events-none absolute top-[38px] w-44 h-44 rounded-full blur-3xl bg-amber-300/35 group-hover:bg-amber-300/45"
              />

              {/* Floor Illumination Pool */}
              <motion.div
                initial={false}
                animate={{
                  opacity: isLit ? 0.75 : 0,
                  scaleX: isLit ? 1 : 0.6,
                }}
                transition={{ duration: 0.5 }}
                className="pointer-events-none absolute bottom-1 w-64 h-10 rounded-full blur-xl bg-amber-400/25"
              />

              {/* Lamp SVG Structure */}
              <svg
                viewBox="0 0 260 360"
                className="relative z-10 w-full h-full overflow-visible drop-shadow-[0_18px_24px_rgba(0,0,0,0.65)]"
              >
                <defs>
                  <linearGradient id="lampShadeGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={isLit ? '#2c2b30' : '#25262e'} />
                    <stop offset="100%" stopColor="#121216" />
                  </linearGradient>
                  <linearGradient id="lampStemGrad" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#101014" />
                    <stop offset="50%" stopColor={isLit ? '#3b3226' : '#2a2b34'} />
                    <stop offset="100%" stopColor="#0d0d10" />
                  </linearGradient>
                  <linearGradient id="cordWeightGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#fde68a" />
                    <stop offset="100%" stopColor="#b45309" />
                  </linearGradient>
                  <radialGradient id="bulbGlowGrad" cx="50%" cy="35%" r="65%">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="55%" stopColor="#fef08a" />
                    <stop offset="100%" stopColor="#f59e0b" />
                  </radialGradient>
                </defs>

                {/* Lamp Stand Base */}
                <rect
                  x="86"
                  y="330"
                  width="88"
                  height="10"
                  rx="5"
                  fill="#141418"
                  stroke={isLit ? 'rgba(253, 224, 145, 0.3)' : 'rgba(255,255,255,0.12)'}
                  strokeWidth="1"
                />
                <rect
                  x="116"
                  y="323"
                  width="28"
                  height="9"
                  rx="3"
                  fill="#1b1b21"
                />

                {/* Vertical Metal Stem */}
                <rect
                  x="127"
                  y="90"
                  width="6"
                  height="236"
                  rx="3"
                  fill="url(#lampStemGrad)"
                />

                {/* Illuminated Diffuser Dome under Shade */}
                <ellipse
                  cx="130"
                  cy="92"
                  rx="32"
                  ry="9"
                  fill={isLit ? 'url(#bulbGlowGrad)' : '#25262e'}
                />

                {/* Horizontal Minimalist Shade */}
                <rect
                  x="58"
                  y="78"
                  width="144"
                  height="14"
                  rx="7"
                  fill="url(#lampShadeGrad)"
                  stroke={
                    isLit
                      ? 'rgba(254, 240, 138, 0.45)'
                      : 'rgba(255, 255, 255, 0.18)'
                  }
                  strokeWidth="1.2"
                  className="transition-all duration-300 group-hover:stroke-amber-200/60"
                />

                {/* Pull Cord + Metallic Pill Weight (Animated Spring Tug on Click) */}
                <motion.g
                  key={pullCount}
                  initial={pullCount > 0 ? { y: 18, rotate: -3 } : { y: 0, rotate: 0 }}
                  animate={{ y: 0, rotate: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 340,
                    damping: 13,
                  }}
                  style={{ transformOrigin: '182px 92px' }}
                >
                  <line
                    x1="182"
                    y1="92"
                    x2="196"
                    y2="212"
                    stroke={isLit ? '#d6b984' : '#71717a'}
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  {/* Metallic Gold Pull Pill */}
                  <rect
                    x="190"
                    y="208"
                    width="12"
                    height="22"
                    rx="6"
                    fill={isLit ? 'url(#cordWeightGrad)' : '#52525b'}
                    stroke={isLit ? '#fef3c7' : '#a1a1aa'}
                    strokeWidth="1"
                  />
                </motion.g>
              </svg>

              {/* Subtle Interactive Hint Badge under Base when OFF */}
              <span
                className={`mt-1 text-[11px] font-medium tracking-wide transition-all duration-300 ${
                  isLit
                    ? 'text-amber-200/60 opacity-0 group-hover:opacity-100'
                    : 'text-stone-400 group-hover:text-amber-200'
                }`}
              >
                {isLit ? 'Éteindre la lampe' : 'Cliquer pour allumer'}
              </span>
            </button>
          </motion.div>

          {/* SMOOTHLY REVEALED LOGIN CARD */}
          <AnimatePresence mode="wait">
            {isLit && (
              <motion.div
                key="lamp-login-card"
                initial={{ opacity: 0, x: 34, scale: 0.94, filter: 'blur(6px)' }}
                animate={{ opacity: 1, x: 0, scale: 1, filter: 'blur(0px)' }}
                exit={{ opacity: 0, x: 24, scale: 0.95, filter: 'blur(6px)' }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-[390px] rounded-[1.5rem] bg-[#13131a]/92 backdrop-blur-xl border border-white/10 p-7 sm:p-8 shadow-[0_28px_80px_-12px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(255,255,255,0.08)]"
              >
                <div className="text-center mb-6">
                  <h1 className="text-2xl font-bold text-white tracking-tight">
                    Connexion Admin
                  </h1>
                  <p className="text-xs text-stone-400 mt-1.5">
                    Accédez à l&apos;espace de gestion Infotech Pro Sn
                  </p>
                </div>

                {activeError && (
                  <div className="mb-4 p-3 rounded-xl bg-rose-500/12 border border-rose-500/30 text-rose-200 text-xs leading-relaxed">
                    {activeError}
                  </div>
                )}

                {resetSent && (
                  <div className="mb-4 p-3 rounded-xl bg-emerald-500/12 border border-emerald-500/30 text-emerald-200 text-xs leading-relaxed">
                    Un lien de réinitialisation a été envoyé à <span className="font-semibold">{email}</span>.
                  </div>
                )}

                <form onSubmit={handleEmailSignIn} className="space-y-3.5">
                  <div>
                    <label htmlFor="admin-email" className="sr-only">
                      Adresse e-mail
                    </label>
                    <input
                      id="admin-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Adresse e-mail"
                      className="w-full rounded-xl bg-[#1a1b23] border border-white/10 px-4 py-3 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-violet-400/60 focus:ring-2 focus:ring-violet-500/20 transition-all"
                    />
                  </div>

                  <div className="relative">
                    <label htmlFor="admin-password" className="sr-only">
                      Mot de passe
                    </label>
                    <input
                      id="admin-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Mot de passe"
                      className="w-full rounded-xl bg-[#1a1b23] border border-white/10 pl-4 pr-11 py-3 text-sm text-white placeholder:text-stone-500 focus:outline-none focus:border-violet-400/60 focus:ring-2 focus:ring-violet-500/20 transition-all"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword
                          ? 'Masquer le mot de passe'
                          : 'Afficher le mot de passe'
                      }
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white transition-colors cursor-pointer"
                    >
                      {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>

                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={handleForgotPassword}
                      className="text-xs font-medium text-violet-400 hover:text-violet-300 transition-colors cursor-pointer"
                    >
                      Mot de passe oublié ?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full py-3 rounded-xl font-semibold text-sm uppercase tracking-wider text-white bg-gradient-to-r from-[#6c5ce7] via-[#7c5dfa] to-[#9b51e0] hover:brightness-110 shadow-[0_10px_28px_-6px_rgba(124,93,250,0.55)] transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 size={16} className="animate-spin" />
                        <span>Connexion...</span>
                      </>
                    ) : (
                      <span>Se connecter</span>
                    )}
                  </button>
                </form>

                {/* Divider */}
                <div className="relative my-5 flex items-center justify-center">
                  <div className="absolute inset-x-0 h-px bg-white/10" />
                  <span className="relative bg-[#13131a] px-3 text-xs text-stone-500">
                    ou
                  </span>
                </div>

                {/* Continue with Google */}
                <button
                  type="button"
                  onClick={() => {
                    setLocalError('');
                    onGoogleLogin();
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-[#191a22] hover:bg-[#22232d] border border-white/10 text-white text-sm font-medium transition-all flex items-center justify-center gap-3 cursor-pointer"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                    <path
                      fill="#EA4335"
                      d="M12 5c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 1.09 14.97 0 12 0 7.31 0 3.25 2.69 1.27 6.61l3.68 2.85C5.82 6.86 8.66 5 12 5z"
                    />
                    <path
                      fill="#4285F4"
                      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.71 2.88c2.17-2 3.71-4.95 3.71-8.7z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M4.95 14.54A7.2 7.2 0 0 1 4.56 12c0-.88.15-1.74.39-2.54L1.27 6.61A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.27 5.39l3.68-2.85z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.71-2.88c-1.08.72-2.45 1.16-4.22 1.16-3.34 0-6.18-1.86-7.05-4.83l-3.68 2.85C3.25 21.31 7.31 24 12 24z"
                    />
                  </svg>
                  <span>Continuer avec Google</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      <div className="h-6" aria-hidden="true" />
    </div>
  );
}
