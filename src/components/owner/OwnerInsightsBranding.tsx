import React, { useState } from 'react';
import {
  BellRing,
  CheckCircle2,
  Database,
  Dumbbell,
  Flame,
  Megaphone,
  Palette,
  RotateCcw,
  Shield,
  Upload,
  UserCheck,
  Zap,
} from 'lucide-react';
import { useFitcore } from '../../context/FitcoreContext';
import { daysUntil, formatReadableDate, todayISO } from '../../lib/dateUtils';
import { AnnouncementRecord, GymBranding } from '../../types/fitcore';
import { BrandLogo } from '../BrandLogo';

export const OwnerInsightsAnnouncements: React.FC = () => {
  const { sharedDemo, sendMemberReminder, publishAnnouncement } = useFitcore();

  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [annCategory, setAnnCategory] = useState<AnnouncementRecord['category']>('update');
  const [toast, setToast] = useState<string | null>(null);

  const today = todayISO();

  const inactiveMembers = sharedDemo.members.filter((m) => {
    if (!m.lastAttendedDate) return true;
    return daysUntil(today, m.lastAttendedDate) >= 5;
  });

  const expiringSoon = sharedDemo.members.filter((m) => {
    const d = daysUntil(m.expiryDate, today);
    return d >= -3 && d <= 10;
  });

  const pendingPayMembers = sharedDemo.members.filter((m) => m.paymentStatus !== 'paid');

  const notify = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 4000);
  };

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!annTitle.trim() || !annMessage.trim()) return;
    publishAnnouncement({ title: annTitle, message: annMessage, category: annCategory });
    setAnnTitle('');
    setAnnMessage('');
    notify('Announcement published! Members can see it on their Home screen.');
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div>
        <h1 className="font-display text-2xl font-bold">Member Insights &amp; Updates</h1>
        <p className="text-xs text-zinc-400 mt-0.5">
          Spot members who need a nudge &amp; broadcast gym announcements
        </p>
      </div>

      {toast && (
        <div className="p-3.5 rounded-2xl bg-[#1C2312] border border-[var(--brand-accent)]/40 text-xs font-semibold text-white flex items-center gap-2">
          <CheckCircle2 size={16} style={{ color: 'var(--brand-accent)' }} />
          <span>{toast}</span>
        </div>
      )}

      {/* Suggested Members to Contact */}
      <section className="bg-[#15161A] border border-white/10 rounded-3xl p-5 space-y-3">
        <div className="flex items-center gap-2">
          <UserCheck size={18} style={{ color: 'var(--brand-accent)' }} />
          <h2 className="font-display font-bold text-base">Suggested Members to Contact</h2>
        </div>

        <div className="space-y-2.5">
          {inactiveMembers.map((m) => (
            <div
              key={`inact-${m.id}`}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-3 rounded-2xl bg-[#0F1013] border border-white/6"
            >
              <div>
                <div className="text-sm font-semibold text-white">{m.fullName}</div>
                <p className="text-xs text-amber-300 mt-0.5">
                  {m.lastAttendedDate
                    ? `Hasn’t attended in ${daysUntil(today, m.lastAttendedDate)} days`
                    : 'Signed up, waiting for first visit'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  sendMemberReminder(
                    m.id,
                    `We miss seeing you at ${sharedDemo.branding.gymName}! Drop by for a quick 25-min session today.`
                  );
                  notify(`Encouragement reminder sent to ${m.fullName}.`);
                }}
                className="h-9 px-3.5 rounded-xl bg-white/8 hover:bg-white/14 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-center cursor-pointer"
              >
                <BellRing size={13} style={{ color: 'var(--brand-accent)' }} />
                <span>Send Check-in Nudge</span>
              </button>
            </div>
          ))}

          {expiringSoon.map((m) => (
            <div
              key={`exp-${m.id}`}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-3 rounded-2xl bg-[#0F1013] border border-white/6"
            >
              <div>
                <div className="text-sm font-semibold text-white">{m.fullName}</div>
                <p className="text-xs text-sky-300 mt-0.5">
                  {m.planName} expires {formatReadableDate(m.expiryDate)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  sendMemberReminder(
                    m.id,
                    `Heads up! Your ${m.planName} expires on ${formatReadableDate(m.expiryDate)}. Tap Profile to request renewal.`
                  );
                  notify(`Renewal reminder sent to ${m.fullName}.`);
                }}
                className="h-9 px-3.5 rounded-xl bg-white/8 hover:bg-white/14 text-xs font-semibold flex items-center gap-1.5 self-start sm:self-center cursor-pointer"
              >
                <BellRing size={13} className="text-sky-300" />
                <span>Send Renewal Reminder</span>
              </button>
            </div>
          ))}

          {pendingPayMembers.length > 0 && (
            <div className="text-xs text-zinc-400 pt-1">
              Also {pendingPayMembers.length} member(s) have pending/overdue dues in Payments.
            </div>
          )}
        </div>
      </section>

      {/* Create Announcement */}
      <section className="bg-[#15161A] border border-white/10 rounded-3xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Megaphone size={18} style={{ color: 'var(--brand-accent)' }} />
          <h2 className="font-display font-bold text-base">Publish Gym Announcement</h2>
        </div>

        <form onSubmit={handlePublish} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="text"
              placeholder="Title (e.g. Diwali Offer or Holiday Hours)"
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              required
              className="sm:col-span-2 h-11 px-3.5 rounded-xl bg-[#0B0B0D] border border-white/12 text-sm text-white"
            />
            <select
              value={annCategory}
              onChange={(e) => setAnnCategory(e.target.value as AnnouncementRecord['category'])}
              className="h-11 px-3 rounded-xl bg-[#0B0B0D] border border-white/12 text-xs font-semibold text-white"
            >
              <option value="update">Gym Update</option>
              <option value="holiday">Holiday Notice</option>
              <option value="offer">Membership Offer</option>
            </select>
          </div>

          <textarea
            rows={2}
            placeholder="Write a clear, friendly message for your members..."
            value={annMessage}
            onChange={(e) => setAnnMessage(e.target.value)}
            required
            className="w-full p-3.5 rounded-xl bg-[#0B0B0D] border border-white/12 text-sm text-white"
          />

          <button
            type="submit"
            className="h-11 px-5 rounded-xl font-bold text-xs cursor-pointer"
            style={{
              backgroundColor: 'var(--brand-accent)',
              color: 'var(--brand-accent-contrast)',
            }}
          >
            Publish Announcement
          </button>
        </form>

        <div className="space-y-2 pt-2 border-t border-white/8">
          {sharedDemo.announcements.map((a) => (
            <div key={a.id} className="px-3.5 py-3 rounded-xl bg-[#0F1013] border border-white/6">
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-white">{a.title}</span>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-white/8 text-zinc-300">
                  {a.category}
                </span>
              </div>
              <p className="text-xs text-zinc-400 mt-1">{a.message}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const ACCENT_SWATCHES = [
  { name: 'Electric Lime', hex: '#C5FA35' },
  { name: 'Sky Cyan', hex: '#38BDF8' },
  { name: 'Coral Pulse', hex: '#FB7185' },
  { name: 'Violet Volt', hex: '#A78BFA' },
  { name: 'Solar Amber', hex: '#FBBF24' },
  { name: 'Mint Flash', hex: '#34D399' },
];

export const OwnerBrandingSettings: React.FC = () => {
  const { sharedDemo, syncStatus, updateBranding, resetDemoWorkspace } = useFitcore();
  const [form, setForm] = useState<GymBranding>(sharedDemo.branding);
  const [savedToast, setSavedToast] = useState(false);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const next = { ...form, logoUrl: reader.result };
        setForm(next);
        updateBranding(next);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateBranding(form);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 3500);
  };

  return (
    <div className="space-y-5 animate-fade-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold">Gym Branding &amp; Info</h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            White-label the entire app for your gym in one click
          </p>
        </div>

        <span className="text-[11px] font-semibold px-3 py-1.5 rounded-full bg-[#15161A] border border-white/10 flex items-center gap-1.5 text-zinc-300">
          <Database size={13} style={{ color: 'var(--brand-accent)' }} />
          <span>
            {syncStatus === 'connected' ? 'Supabase Sync Active' : 'Local Demo Mode (Run schema.sql to sync)'}
          </span>
        </span>
      </div>

      {/* Live Preview Banner */}
      <div className="bg-[#15161A] border border-white/10 rounded-3xl p-5 flex items-center justify-between gap-4">
        <BrandLogo branding={form} size="lg" showTagline />
        <span
          className="text-xs font-bold px-3 py-1.5 rounded-full shrink-0"
          style={{
            backgroundColor: form.accentColor,
            color: '#0B0B0D',
          }}
        >
          Live Preview
        </span>
      </div>

      {savedToast && (
        <div className="p-3.5 rounded-2xl bg-[#1C2312] border border-[var(--brand-accent)]/40 text-xs font-semibold text-white flex items-center gap-2">
          <CheckCircle2 size={16} style={{ color: 'var(--brand-accent)' }} />
          <span>Branding updated across both Member &amp; Owner apps!</span>
        </div>
      )}

      <form onSubmit={handleSave} className="bg-[#15161A] border border-white/10 rounded-3xl p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">Gym Name</label>
            <input
              type="text"
              value={form.gymName}
              onChange={(e) => setForm({ ...form, gymName: e.target.value })}
              required
              className="w-full h-11 px-3.5 rounded-xl bg-[#0B0B0D] border border-white/12 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">Tagline</label>
            <input
              type="text"
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
              className="w-full h-11 px-3.5 rounded-xl bg-[#0B0B0D] border border-white/12 text-sm text-white"
            />
          </div>
        </div>

        {/* Logo Preset & Upload */}
        <div className="space-y-2">
          <label className="block text-xs text-zinc-400">Gym Logo Icon or Image</label>
          <div className="flex flex-wrap items-center gap-2.5">
            {(
              [
                { id: 'zap', icon: <Zap size={18} /> },
                { id: 'dumbbell', icon: <Dumbbell size={18} /> },
                { id: 'flame', icon: <Flame size={18} /> },
                { id: 'shield', icon: <Shield size={18} /> },
              ] as const
            ).map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => setForm({ ...form, logoPreset: preset.id, logoUrl: '' })}
                className={`w-11 h-11 rounded-xl border flex items-center justify-center cursor-pointer ${
                  form.logoPreset === preset.id && !form.logoUrl
                    ? 'border-[var(--brand-accent)] bg-white/12 text-white'
                    : 'border-white/10 bg-[#0B0B0D] text-zinc-400'
                }`}
              >
                {preset.icon}
              </button>
            ))}

            <label className="h-11 px-4 rounded-xl bg-white/8 hover:bg-white/14 text-xs font-semibold flex items-center gap-2 cursor-pointer">
              <Upload size={14} />
              <span>Upload Logo</span>
              <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
            </label>
          </div>
        </div>

        {/* Accent Color Picker */}
        <div className="space-y-2">
          <label className="flex items-center gap-1.5 text-xs text-zinc-400">
            <Palette size={13} />
            <span>Brand Accent Colour</span>
          </label>
          <div className="flex flex-wrap items-center gap-2.5">
            {ACCENT_SWATCHES.map((sw) => (
              <button
                key={sw.hex}
                type="button"
                onClick={() => {
                  const next = { ...form, accentColor: sw.hex };
                  setForm(next);
                  updateBranding(next);
                }}
                className={`w-9 h-9 rounded-full border-2 cursor-pointer transition-transform ${
                  form.accentColor.toLowerCase() === sw.hex.toLowerCase()
                    ? 'border-white scale-110'
                    : 'border-transparent'
                }`}
                style={{ backgroundColor: sw.hex }}
                title={sw.name}
                aria-label={sw.name}
              />
            ))}
            <input
              type="color"
              value={form.accentColor}
              onChange={(e) => {
                const next = { ...form, accentColor: e.target.value };
                setForm(next);
                updateBranding(next);
              }}
              className="w-10 h-9 rounded-lg bg-transparent cursor-pointer border border-white/15"
              title="Custom hex color"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">Contact Phone</label>
            <input
              type="text"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full h-11 px-3.5 rounded-xl bg-[#0B0B0D] border border-white/12 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs text-zinc-400 mb-1.5">Contact Email</label>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full h-11 px-3.5 rounded-xl bg-[#0B0B0D] border border-white/12 text-sm text-white"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1.5">Gym Address</label>
          <input
            type="text"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            className="w-full h-11 px-3.5 rounded-xl bg-[#0B0B0D] border border-white/12 text-sm text-white"
          />
        </div>

        <div>
          <label className="block text-xs text-zinc-400 mb-1.5">Opening Hours</label>
          <input
            type="text"
            value={form.openingHours}
            onChange={(e) => setForm({ ...form, openingHours: e.target.value })}
            className="w-full h-11 px-3.5 rounded-xl bg-[#0B0B0D] border border-white/12 text-sm text-white"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              resetDemoWorkspace();
              setSavedToast(true);
            }}
            className="h-11 px-4 rounded-xl bg-white/6 hover:bg-white/12 text-xs font-semibold text-zinc-300 flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw size={14} />
            <span>Reset Demo Data</span>
          </button>

          <button
            type="submit"
            className="h-11 px-6 rounded-xl font-bold text-sm cursor-pointer"
            style={{
              backgroundColor: 'var(--brand-accent)',
              color: 'var(--brand-accent-contrast)',
            }}
          >
            Save Branding
          </button>
        </div>
      </form>
    </div>
  );
};
