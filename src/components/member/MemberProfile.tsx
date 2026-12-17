import React, { useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Edit3,
  LogOut,
  MapPin,
  Phone,
  RefreshCw,
  Clock,
} from 'lucide-react';
import { useFitcore } from '../../context/FitcoreContext';
import { daysUntil, formatReadableDate } from '../../lib/dateUtils';
import { AttendanceCalendar } from './AttendanceCalendar';

interface MemberProfileProps {
  onBack: () => void;
  onEditOnboarding: () => void;
}

export const MemberProfile: React.FC<MemberProfileProps> = ({ onBack, onEditOnboarding }) => {
  const {
    session,
    sharedDemo,
    memberState,
    currentMemberRecord,
    memberAttendanceDates,
    requestMembershipRenewal,
    logout,
  } = useFitcore();

  const [renewalSent, setRenewalSent] = useState(false);

  if (!session || !memberState) return null;

  const { branding } = sharedDemo;
  const remainingDays = currentMemberRecord ? daysUntil(currentMemberRecord.expiryDate) : 30;
  const hasPendingRenewal =
    renewalSent ||
    sharedDemo.renewalRequests.some(
      (r) => r.memberId === currentMemberRecord?.id && r.status === 'pending'
    );

  const handleRequestRenewal = () => {
    requestMembershipRenewal();
    setRenewalSent(true);
  };

  return (
    <div className="space-y-5 animate-fade-up pb-8">
      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          className="h-10 px-3.5 rounded-xl bg-[#15161A] border border-white/10 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>
        <h1 className="font-display font-bold text-lg">Profile &amp; Membership</h1>
        <button
          type="button"
          onClick={logout}
          className="h-10 px-3 rounded-xl bg-rose-500/12 border border-rose-500/25 text-xs font-semibold text-rose-300 flex items-center gap-1.5 cursor-pointer"
        >
          <LogOut size={14} />
          <span>Logout</span>
        </button>
      </div>

      {/* Member Card */}
      <div className="bg-[#15161A] border border-white/10 rounded-3xl p-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="font-display text-xl font-bold">{session.fullName}</h2>
          <p className="text-xs text-zinc-400 mt-0.5">{session.email}</p>
          <p className="text-xs text-zinc-400">{session.phone}</p>
        </div>
        <button
          type="button"
          onClick={onEditOnboarding}
          className="px-3.5 py-2.5 rounded-xl bg-white/8 hover:bg-white/14 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
        >
          <Edit3 size={14} style={{ color: 'var(--brand-accent)' }} />
          <span>Edit Answers</span>
        </button>
      </div>

      {/* Membership Details */}
      <section className="bg-[#15161A] border border-white/10 rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CreditCard size={18} style={{ color: 'var(--brand-accent)' }} />
            <h3 className="font-display font-bold text-base">Membership Details</h3>
          </div>
          <span
            className={`text-[11px] font-bold uppercase px-2.5 py-1 rounded-full ${
              currentMemberRecord?.paymentStatus === 'paid'
                ? 'bg-emerald-500/15 text-emerald-300'
                : 'bg-amber-500/15 text-amber-300'
            }`}
          >
            {currentMemberRecord?.paymentStatus || 'paid'}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 text-xs">
          <div className="rounded-2xl bg-[#0F1013] border border-white/6 p-3">
            <div className="text-zinc-400">Current Plan</div>
            <div className="font-bold text-sm text-white mt-0.5">
              {currentMemberRecord?.planName || 'Quarterly Pro'}
            </div>
          </div>
          <div className="rounded-2xl bg-[#0F1013] border border-white/6 p-3">
            <div className="text-zinc-400">Remaining Days</div>
            <div className="font-bold text-sm mt-0.5" style={{ color: 'var(--brand-accent)' }}>
              {Math.max(0, remainingDays)} days left
            </div>
          </div>
          <div className="rounded-2xl bg-[#0F1013] border border-white/6 p-3">
            <div className="text-zinc-400">Start Date</div>
            <div className="font-semibold text-white mt-0.5">
              {currentMemberRecord ? formatReadableDate(currentMemberRecord.startDate) : 'Today'}
            </div>
          </div>
          <div className="rounded-2xl bg-[#0F1013] border border-white/6 p-3">
            <div className="text-zinc-400">Expiry Date</div>
            <div className="font-semibold text-white mt-0.5">
              {currentMemberRecord ? formatReadableDate(currentMemberRecord.expiryDate) : '—'}
            </div>
          </div>
        </div>

        <p className="text-xs text-zinc-400 leading-relaxed">
          Need to extend or switch your plan? Send a renewal request directly to the {branding.gymName} desk — pay via UPI, card, or cash at reception.
        </p>

        {hasPendingRenewal ? (
          <div className="rounded-2xl bg-[#1C2312] border border-[var(--brand-accent)]/40 px-4 py-3 text-xs font-semibold flex items-center gap-2 text-white">
            <CheckCircle2 size={16} style={{ color: 'var(--brand-accent)' }} />
            <span>Renewal request sent! The gym owner can approve it right from their dashboard.</span>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleRequestRenewal}
            className="w-full h-12 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            style={{
              backgroundColor: 'var(--brand-accent)',
              color: 'var(--brand-accent-contrast)',
            }}
          >
            <RefreshCw size={16} />
            <span>Request Renewal</span>
          </button>
        )}
      </section>

      {/* Monthly Attendance Calendar */}
      <AttendanceCalendar attendedDates={memberAttendanceDates} title="Your Attendance History" />

      {/* Gym Info */}
      <section className="bg-[#15161A] border border-white/10 rounded-3xl p-5 space-y-2.5 text-xs text-zinc-300">
        <h3 className="font-display font-bold text-sm text-white mb-2">{branding.gymName} Info</h3>
        <p className="flex items-start gap-2">
          <MapPin size={14} className="shrink-0 mt-0.5 text-zinc-400" />
          <span>{branding.address}</span>
        </p>
        <p className="flex items-start gap-2">
          <Clock size={14} className="shrink-0 mt-0.5 text-zinc-400" />
          <span>{branding.openingHours}</span>
        </p>
        <p className="flex items-start gap-2">
          <Phone size={14} className="shrink-0 mt-0.5 text-zinc-400" />
          <span>{branding.phone} • {branding.email}</span>
        </p>
      </section>
    </div>
  );
};
