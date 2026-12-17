import React, { useState } from 'react';
import { ArrowRight, Building2, CheckCircle2, Dumbbell, ShieldCheck, Sparkles, User } from 'lucide-react';
import { useFitcore } from '../context/FitcoreContext';
import { UserRole } from '../types/fitcore';
import { BrandLogo } from './BrandLogo';

export const WelcomeScreen: React.FC = () => {
  const { sharedDemo, login } = useFitcore();
  const { branding } = sharedDemo;

  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [error, setError] = useState('');

  const handleRolePick = (role: UserRole) => {
    setSelectedRole(role);
    setError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRole) {
      setError('Please choose whether you are a Gym Member or a Gym Owner.');
      return;
    }
    if (!fullName.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setError('Please enter a valid email address.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 8) {
      setError('Please enter your mobile number.');
      return;
    }

    login(selectedRole, fullName, email, phone);
  };

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-white flex flex-col justify-between relative overflow-hidden">
      {/* Subtle athletic radial glow */}
      <div
        className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 w-[520px] h-[520px] rounded-full opacity-20 blur-[110px]"
        style={{ backgroundColor: 'var(--brand-accent)' }}
      />

      <main className="relative z-10 w-full max-w-lg mx-auto px-5 pt-10 pb-8 flex-1 flex flex-col justify-center">
        {/* Brand Header */}
        <div className="mb-8 animate-fade-up">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs text-zinc-300 mb-5">
            <Sparkles size={13} style={{ color: 'var(--brand-accent)' }} />
            <span>Personalised Gym Companion</span>
          </div>

          <BrandLogo branding={branding} size="lg" showTagline />

          <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-tight mt-6 leading-[1.12]">
            Train smarter, eat right &amp; build consistency.
          </h1>
          <p className="text-zinc-400 text-sm sm:text-base mt-3 leading-relaxed">
            Welcome to <span className="text-white font-medium">{branding.gymName}</span>. Simple workouts, Indian meal plans, and effortless gym management — ready in seconds.
          </p>
        </div>

        {/* Step 1: Role Selection */}
        <div className="space-y-3 mb-6 animate-fade-up">
          <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Choose how you’re using the app
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleRolePick('member')}
              className={`group text-left p-4 rounded-2xl border transition-all duration-200 flex items-start gap-3.5 cursor-pointer ${
                selectedRole === 'member'
                  ? 'bg-[#181A1F] border-[var(--brand-accent)] shadow-lg'
                  : 'bg-[#141519] border-white/10 hover:border-white/25'
              }`}
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors"
                style={
                  selectedRole === 'member'
                    ? { backgroundColor: 'var(--brand-accent)', color: 'var(--brand-accent-contrast)' }
                    : { backgroundColor: 'rgba(255,255,255,0.06)', color: '#FFFFFF' }
                }
              >
                <Dumbbell size={20} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-base text-white">I'm a Gym Member</span>
                  {selectedRole === 'member' && (
                    <CheckCircle2 size={18} style={{ color: 'var(--brand-accent)' }} />
                  )}
                </div>
                <p className="text-xs text-zinc-400 mt-1">
                  Personal workouts, daily meals, streaks &amp; coach
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => handleRolePick('owner')}
              className={`group text-left p-4 rounded-2xl border transition-all duration-200 flex items-start gap-3.5 cursor-pointer ${
                selectedRole === 'owner'
                  ? 'bg-[#181A1F] border-[var(--brand-accent)] shadow-lg'
                  : 'bg-[#141519] border-white/10 hover:border-white/25'
              }`}
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 transition-colors"
                style={
                  selectedRole === 'owner'
                    ? { backgroundColor: 'var(--brand-accent)', color: 'var(--brand-accent-contrast)' }
                    : { backgroundColor: 'rgba(255,255,255,0.06)', color: '#FFFFFF' }
                }
              >
                <Building2 size={20} />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-base text-white">I'm a Gym Owner</span>
                  {selectedRole === 'owner' && (
                    <CheckCircle2 size={18} style={{ color: 'var(--brand-accent)' }} />
                  )}
                </div>
                <p className="text-xs text-zinc-400 mt-1">
                  Members, attendance, plans, revenue &amp; branding
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Step 2: 3 Simple Fields */}
        {selectedRole && (
          <form onSubmit={handleSubmit} className="bg-[#141519] border border-white/10 rounded-3xl p-5 space-y-4 animate-fade-up">
            <div className="flex items-center gap-2 text-sm font-medium text-zinc-200">
              <User size={16} style={{ color: 'var(--brand-accent)' }} />
              <span>
                {selectedRole === 'member'
                  ? 'Enter your details to start your member journey'
                  : 'Enter your details to open the owner demo dashboard'}
              </span>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5" htmlFor="fullName">
                Full name
              </label>
              <input
                id="fullName"
                type="text"
                placeholder={selectedRole === 'member' ? 'e.g. Aarav Sharma' : 'e.g. Vikram Singh'}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="w-full h-12 px-4 rounded-xl bg-[#0B0B0D] border border-white/12 text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-[var(--brand-accent)] transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5" htmlFor="email">
                Email address
              </label>
              <input
                id="email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-12 px-4 rounded-xl bg-[#0B0B0D] border border-white/12 text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-[var(--brand-accent)] transition-colors"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-400 mb-1.5" htmlFor="phone">
                Mobile number
              </label>
              <input
                id="phone"
                type="tel"
                placeholder="+91 98765 43210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full h-12 px-4 rounded-xl bg-[#0B0B0D] border border-white/12 text-white placeholder-zinc-500 text-sm focus:outline-none focus:border-[var(--brand-accent)] transition-colors"
                required
              />
            </div>

            {error && (
              <p className="text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl px-3 py-2">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="w-full h-13 rounded-2xl font-bold text-base flex items-center justify-center gap-2 transition-transform active:scale-[0.98] cursor-pointer shadow-lg"
              style={{
                backgroundColor: 'var(--brand-accent)',
                color: 'var(--brand-accent-contrast)',
              }}
            >
              <span>Get Started</span>
              <ArrowRight size={18} />
            </button>

            <div className="flex items-start gap-2 pt-1 text-[11px] text-zinc-400 leading-relaxed">
              <ShieldCheck size={15} className="shrink-0 mt-0.5 text-zinc-500" />
              <span>
                Instant demo access — no password or OTP needed. Your personal fitness &amp; diet details stay private on this device.
              </span>
            </div>
          </form>
        )}
      </main>

      <footer className="relative z-10 text-center pb-5 px-4 text-xs text-zinc-500">
        {branding.address} • {branding.openingHours}
      </footer>
    </div>
  );
};
