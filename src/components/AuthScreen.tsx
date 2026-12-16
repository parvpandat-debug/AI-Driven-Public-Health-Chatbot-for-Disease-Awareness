import { useMemo, useState, type FormEvent } from 'react';
import {
  ShieldPlus,
  ShieldCheck,
  Lock,
  Mail,
  User,
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  Globe,
  PhoneCall,
  Sparkles,
  Stethoscope,
  MapPin,
  ArrowRight,
  CheckCircle2,
  HeartPulse,
  Languages,
} from 'lucide-react';
import { Language } from '../types';
import { languages, translations } from '../i18n/translations';
import { useAuth } from '../hooks/useAuth';

interface Props {
  language: Language;
  onLanguageChange: (lang: Language) => void;
}

type FeatureKey = 'ai' | 'languages' | 'hospitals';

const EMAIL_CHECK_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const SAMPLE_AI_PREVIEWS = [
  {
    id: 'fever',
    label: 'Fever & Chills',
    question: 'What home care helps mild fever & chills?',
    answer:
      'Stay hydrated with water or ORS, rest in a cool room, monitor temperature every 4 hours, and seek care immediately if fever exceeds 103°F (39.4°C) or lasts over 3 days.',
  },
  {
    id: 'prevention',
    label: 'Flu Prevention',
    question: 'How can I protect my family this flu season?',
    answer:
      'Get an annual flu vaccine, wash hands with soap for 20+ seconds, ventilate indoor spaces, and avoid close contact when feeling unwell.',
  },
  {
    id: 'sugar',
    label: 'Blood Sugar Signs',
    question: 'Early signs of high blood sugar?',
    answer:
      'Watch for frequent urination, excessive thirst, unexplained fatigue, or blurred vision—consult a physician for a simple fasting glucose or HbA1c test.',
  },
];

function evaluatePassword(password: string) {
  const hasLength = password.length >= 6;
  const hasUpperOrLower = /[a-z]/.test(password) && /[A-Z]/.test(password);
  const hasNumber = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  const score = [hasLength, hasUpperOrLower || password.length >= 10, hasNumber, hasSymbol].filter(Boolean).length;

  const labels = ['Too short', 'Weak', 'Fair', 'Good', 'Strong'];
  const colors = ['bg-slate-200', 'bg-rose-500', 'bg-amber-500', 'bg-teal-500', 'bg-emerald-500'];

  return {
    score,
    label: password ? labels[score] : '',
    barColor: colors[score],
    hasLength,
    hasMixed: hasNumber && (/[A-Za-z]/.test(password)),
    hasSymbol,
  };
}

export default function AuthScreen({ language, onLanguageChange }: Props) {
  const { login, register } = useAuth();
  const t = translations[language];

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [activeFeature, setActiveFeature] = useState<FeatureKey>('ai');
  const [selectedSampleId, setSelectedSampleId] = useState<string>(SAMPLE_AI_PREVIEWS[0].id);

  const isEmailValid = useMemo(() => EMAIL_CHECK_REGEX.test(email.trim()), [email]);
  const passwordMeta = useMemo(() => evaluatePassword(password), [password]);
  const activeSample = useMemo(
    () => SAMPLE_AI_PREVIEWS.find(s => s.id === selectedSampleId) || SAMPLE_AI_PREVIEWS[0],
    [selectedSampleId]
  );

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email.trim(), password);
      } else {
        await register(name.trim(), email.trim(), password);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setIsSubmitting(false);
    }
  }

  function switchMode(nextMode: 'login' | 'register') {
    setMode(nextMode);
    setError(null);
  }

  return (
    <div className="relative min-h-[100dvh] overflow-x-hidden bg-gradient-to-br from-slate-50 via-teal-50/60 to-emerald-50 flex flex-col justify-between p-4 sm:p-6 lg:p-8">
      {/* Ambient Background Orbs */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="animate-float-slow absolute -top-24 -left-24 w-96 h-96 rounded-full bg-teal-300/25 blur-3xl" />
        <div className="animate-float-slow-delayed absolute top-1/3 -right-24 w-[28rem] h-[28rem] rounded-full bg-emerald-300/25 blur-3xl" />
        <div className="absolute -bottom-28 left-1/3 w-80 h-80 rounded-full bg-cyan-200/25 blur-3xl" />
      </div>

      {/* Top Navigation */}
      <header className="relative z-10 max-w-6xl w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 bg-gradient-to-br from-teal-700 to-emerald-700 rounded-2xl flex items-center justify-center shadow-md shadow-teal-900/15">
            <ShieldPlus size={21} className="text-white" />
            <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 border-2 border-white rounded-full animate-pulse" />
          </div>
          <div>
            <p className="text-sm sm:text-base font-bold text-slate-900 leading-tight">{t.appTitle}</p>
            <p className="text-[11px] text-slate-500 leading-tight hidden sm:block">{t.appSubtitle}</p>
          </div>
        </div>

        {/* Language Switcher */}
        <div className="flex items-center gap-1.5 bg-white/90 backdrop-blur-md border border-slate-200/80 rounded-full px-3 py-1.5 shadow-sm hover:border-teal-300 transition-colors">
          <Globe size={14} className="text-teal-600" />
          <select
            aria-label="Select language"
            value={language}
            onChange={e => onLanguageChange(e.target.value as Language)}
            className="bg-transparent text-xs font-semibold text-slate-700 outline-none cursor-pointer pr-1"
          >
            {languages.map(lang => (
              <option key={lang.code} value={lang.code}>
                {lang.nativeName}
              </option>
            ))}
          </select>
        </div>
      </header>

      {/* Main Split Content */}
      <main className="relative z-10 max-w-6xl w-full mx-auto my-6 lg:my-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Left Interactive Showcase */}
        <section className="lg:col-span-7 space-y-6 order-2 lg:order-1">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur-sm border border-teal-200/80 text-teal-800 text-xs font-semibold shadow-xs">
              <ShieldCheck size={14} className="text-emerald-600" />
              <span>{t.authSecurityBadge}</span>
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Trusted public health guidance,{' '}
              <span className="bg-gradient-to-r from-teal-700 to-emerald-600 bg-clip-text text-transparent">
                personalized &amp; instant.
              </span>
            </h2>
            <p className="text-sm sm:text-base text-slate-600 max-w-xl leading-relaxed">
              {t.authSubtitle}
            </p>
          </div>

          {/* Interactive Feature Explorer Tabs */}
          <div className="bg-white/80 backdrop-blur-xl rounded-3xl border border-white/90 shadow-xl shadow-teal-900/5 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setActiveFeature('ai')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-semibold transition-all ${
                  activeFeature === 'ai'
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'bg-slate-100/80 text-slate-600 hover:bg-teal-50 hover:text-teal-800'
                }`}
              >
                <Stethoscope size={14} />
                <span>AI Symptom Guide</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveFeature('languages')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-semibold transition-all ${
                  activeFeature === 'languages'
                    ? 'bg-teal-700 text-white shadow-sm'
                    : 'bg-slate-100/80 text-slate-600 hover:bg-teal-50 hover:text-teal-800'
                }`}
              >
                <Languages size={14} />
                <span>4 Languages</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveFeature('hospitals')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl text-xs font-semibold transition-all ${
                  activeFeature === 'hospitals'
                    ? 'bg-rose-600 text-white shadow-sm'
                    : 'bg-slate-100/80 text-slate-600 hover:bg-rose-50 hover:text-rose-700'
                }`}
              >
                <MapPin size={14} />
                <span>Nearby Care &amp; SOS</span>
              </button>
            </div>

            {/* Interactive Preview Stage */}
            {activeFeature === 'ai' && (
              <div className="animate-fade-slide-up space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {SAMPLE_AI_PREVIEWS.map(sample => (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => setSelectedSampleId(sample.id)}
                      className={`px-3 py-1 rounded-full text-[11px] font-medium border transition-all ${
                        selectedSampleId === sample.id
                          ? 'bg-teal-50 border-teal-300 text-teal-800 shadow-2xs'
                          : 'bg-white border-slate-200 text-slate-600 hover:border-teal-200'
                      }`}
                    >
                      {sample.label}
                    </button>
                  ))}
                </div>
                <div className="bg-slate-50/90 border border-slate-100 rounded-2xl p-3.5 space-y-2.5">
                  <div className="flex justify-end">
                    <div className="bg-teal-700 text-white text-xs px-3.5 py-2 rounded-2xl rounded-br-sm max-w-[85%] shadow-xs">
                      {activeSample.question}
                    </div>
                  </div>
                  <div className="flex items-start gap-2.5">
                    <div className="w-7 h-7 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Sparkles size={14} />
                    </div>
                    <div className="bg-white border border-slate-200/80 text-slate-700 text-xs px-3.5 py-2.5 rounded-2xl rounded-tl-sm leading-relaxed shadow-2xs">
                      {activeSample.answer}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeFeature === 'languages' && (
              <div className="animate-fade-slide-up space-y-3">
                <p className="text-xs text-slate-500">
                  Click any language below to switch the interface live:
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {languages.map(lang => (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => onLanguageChange(lang.code)}
                      className={`p-3 rounded-2xl border text-left transition-all ${
                        language === lang.code
                          ? 'bg-teal-50 border-teal-400 text-teal-900 shadow-xs ring-2 ring-teal-200/70'
                          : 'bg-white border-slate-200 text-slate-700 hover:border-teal-300 hover:bg-teal-50/30'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-base">{lang.flag}</span>
                        {language === lang.code && <CheckCircle2 size={14} className="text-teal-600" />}
                      </div>
                      <p className="text-xs font-bold leading-tight">{lang.nativeName}</p>
                      <p className="text-[10px] text-slate-400">{lang.name}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {activeFeature === 'hospitals' && (
              <div className="animate-fade-slide-up grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <a
                  href="tel:112"
                  className="flex items-center justify-between p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 hover:bg-rose-100 transition-colors"
                >
                  <div>
                    <p className="text-[10px] uppercase font-bold text-rose-500">National SOS</p>
                    <p className="text-base font-extrabold">112</p>
                  </div>
                  <PhoneCall size={18} className="text-rose-600" />
                </a>
                <a
                  href="tel:108"
                  className="flex items-center justify-between p-3 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 hover:bg-amber-100 transition-colors"
                >
                  <div>
                    <p className="text-[10px] uppercase font-bold text-amber-600">Ambulance</p>
                    <p className="text-base font-extrabold">108</p>
                  </div>
                  <HeartPulse size={18} className="text-amber-600" />
                </a>
                <a
                  href="tel:14416"
                  className="flex items-center justify-between p-3 rounded-2xl bg-teal-50 border border-teal-200 text-teal-900 hover:bg-teal-100 transition-colors"
                >
                  <div>
                    <p className="text-[10px] uppercase font-bold text-teal-600">Tele-MANAS</p>
                    <p className="text-base font-extrabold">14416</p>
                  </div>
                  <PhoneCall size={18} className="text-teal-600" />
                </a>
              </div>
            )}
          </div>
        </section>

        {/* Right Interactive Auth Card */}
        <section className="lg:col-span-5 order-1 lg:order-2">
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl shadow-teal-950/10 border border-white overflow-hidden">
            {/* Gradient Top Accent */}
            <div className="bg-gradient-to-r from-teal-800 via-teal-700 to-emerald-700 px-6 py-6 text-white relative overflow-hidden">
              <div
                aria-hidden="true"
                className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10 blur-xl"
              />
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                {mode === 'login' ? t.authSignInTitle : t.authSignUpTitle}
              </h1>
              <p className="text-xs text-teal-100 mt-1.5 leading-relaxed">
                {mode === 'login'
                  ? 'Sign in to continue your health conversations & care search.'
                  : 'Get started in seconds with a private health assistant account.'}
              </p>
            </div>

            {/* Animated Sliding Tab Switcher */}
            <div className="px-6 pt-5">
              <div className="relative grid grid-cols-2 bg-slate-100 p-1 rounded-2xl">
                <span
                  aria-hidden="true"
                  className={`absolute top-1 bottom-1 w-[calc(50%-4px)] rounded-xl bg-white shadow-sm transition-transform duration-200 ease-out ${
                    mode === 'login' ? 'translate-x-0' : 'translate-x-full'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className={`relative z-10 py-2.5 text-xs font-bold rounded-xl transition-colors ${
                    mode === 'login' ? 'text-teal-800' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {t.authSignInTab}
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className={`relative z-10 py-2.5 text-xs font-bold rounded-xl transition-colors ${
                    mode === 'register' ? 'text-teal-800' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {t.authSignUpTab}
                </button>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="animate-fade-slide-up flex items-start gap-2.5 p-3 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                  <AlertCircle size={16} className="shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              {mode === 'register' && (
                <div className="animate-fade-slide-up">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {t.authNameLabel}
                  </label>
                  <div className="relative group">
                    <User
                      size={15}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-600 transition-colors"
                    />
                    <input
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder={t.authNamePlaceholder}
                      className="w-full pl-10 pr-3.5 py-2.5 text-base sm:text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 transition-all"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  {t.authEmailLabel}
                </label>
                <div className="relative group">
                  <Mail
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-600 transition-colors"
                  />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder={t.authEmailPlaceholder}
                    className="w-full pl-10 pr-10 py-2.5 text-base sm:text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 transition-all"
                  />
                  {isEmailValid && (
                    <CheckCircle2
                      size={16}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-emerald-500 animate-fade-slide-up"
                    />
                  )}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-slate-700">
                    {t.authPasswordLabel}
                  </label>
                  {mode === 'register' && passwordMeta.label && (
                    <span className="text-[11px] font-semibold text-slate-500">
                      {passwordMeta.label}
                    </span>
                  )}
                </div>
                <div className="relative group">
                  <Lock
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-600 transition-colors"
                  />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder={t.authPasswordPlaceholder}
                    className="w-full pl-10 pr-10 py-2.5 text-base sm:text-sm bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-teal-500 focus:ring-4 focus:ring-teal-500/10 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>

                {/* Live Password Strength Meter in Create Account Mode */}
                {mode === 'register' && password.length > 0 && (
                  <div className="mt-2.5 space-y-2 animate-fade-slide-up">
                    <div className="grid grid-cols-4 gap-1.5">
                      {[1, 2, 3, 4].map(step => (
                        <div
                          key={step}
                          className={`h-1.5 rounded-full transition-all duration-300 ${
                            passwordMeta.score >= step ? passwordMeta.barColor : 'bg-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
                      <span className={passwordMeta.hasLength ? 'text-emerald-600 font-medium' : 'text-slate-400'}>
                        {passwordMeta.hasLength ? '✓' : '○'} 6+ characters
                      </span>
                      <span className={passwordMeta.hasMixed ? 'text-emerald-600 font-medium' : 'text-slate-400'}>
                        {passwordMeta.hasMixed ? '✓' : '○'} Letters &amp; numbers
                      </span>
                      <span className={passwordMeta.hasSymbol ? 'text-emerald-600 font-medium' : 'text-slate-400'}>
                        {passwordMeta.hasSymbol ? '✓' : '○'} Symbol
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="group w-full py-3 px-4 bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 disabled:opacity-60 text-white text-sm font-semibold rounded-xl shadow-md shadow-teal-900/15 hover:shadow-lg transition-all flex items-center justify-center gap-2 active:scale-[0.99]"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    <span>{mode === 'login' ? t.authSigningIn : t.authCreatingAccount}</span>
                  </>
                ) : (
                  <>
                    <span>{mode === 'login' ? t.authSignInBtn : t.authSignUpBtn}</span>
                    <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
                  </>
                )}
              </button>

              <p className="text-center text-xs text-slate-500 pt-1">
                {mode === 'login' ? (
                  <>
                    New to Health Shield?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('register')}
                      className="font-semibold text-teal-700 hover:text-teal-900 underline underline-offset-2"
                    >
                      {t.authSignUpTab}
                    </button>
                  </>
                ) : (
                  <>
                    Already have an account?{' '}
                    <button
                      type="button"
                      onClick={() => switchMode('login')}
                      className="font-semibold text-teal-700 hover:text-teal-900 underline underline-offset-2"
                    >
                      {t.authSignInTab}
                    </button>
                  </>
                )}
              </p>
            </form>
          </div>
        </section>
      </main>

      {/* Bottom Emergency & Disclaimer Footer */}
      <footer className="relative z-10 max-w-6xl w-full mx-auto space-y-2.5">
        <div className="bg-rose-50/90 backdrop-blur-sm border border-rose-200/80 rounded-2xl px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs text-rose-800">
          <p className="leading-snug font-medium">{t.emergencyDesc}</p>
          <a
            href="tel:112"
            className="shrink-0 inline-flex items-center gap-1.5 bg-rose-600 hover:bg-rose-700 text-white px-3 py-1.5 rounded-xl font-bold shadow-xs transition-colors"
          >
            <PhoneCall size={12} /> Call 112
          </a>
        </div>
        <p className="text-center text-[11px] text-slate-500 leading-relaxed">
          <strong>{t.medicalDisclaimerTitle}</strong> {t.medicalDisclaimerText}
        </p>
      </footer>
    </div>
  );
}
