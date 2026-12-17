import React, { useState } from 'react';
import {
  CalendarCheck,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Megaphone,
  Palette,
  Tag,
  Users,
} from 'lucide-react';
import { useFitcore } from '../../context/FitcoreContext';
import { BrandLogo } from '../BrandLogo';
import { OwnerOverview } from './OwnerOverview';
import { OwnerMembers } from './OwnerMembers';
import { OwnerAttendance } from './OwnerAttendance';
import { OwnerPaymentsRenewals, OwnerPlans } from './OwnerPlansPayments';
import { OwnerBrandingSettings, OwnerInsightsAnnouncements } from './OwnerInsightsBranding';

type OwnerSection =
  | 'overview'
  | 'members'
  | 'attendance'
  | 'plans'
  | 'payments'
  | 'insights'
  | 'branding';

export const OwnerPortal: React.FC = () => {
  const { session, sharedDemo, logout } = useFitcore();
  const [section, setSection] = useState<OwnerSection>('overview');

  if (!session) return null;

  const navItems: { id: OwnerSection; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard size={18} /> },
    { id: 'members', label: 'Members', icon: <Users size={18} /> },
    { id: 'attendance', label: 'Attendance', icon: <CalendarCheck size={18} /> },
    { id: 'plans', label: 'Plans', icon: <Tag size={18} /> },
    { id: 'payments', label: 'Payments', icon: <CreditCard size={18} /> },
    { id: 'insights', label: 'Insights', icon: <Megaphone size={18} /> },
    { id: 'branding', label: 'Branding', icon: <Palette size={18} /> },
  ];

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-white flex flex-col">
      {/* Top Header */}
      <header className="sticky top-0 z-20 bg-[#0B0B0D]/90 backdrop-blur-md border-b border-white/8">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <BrandLogo branding={sharedDemo.branding} size="sm" />
            <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-white/8 text-zinc-300 hidden sm:inline">
              Owner Portal
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="text-xs text-zinc-400 hidden sm:inline">
              {session.fullName}
            </span>
            <button
              type="button"
              onClick={logout}
              className="h-9 px-3 rounded-xl bg-rose-500/12 border border-rose-500/25 text-xs font-semibold text-rose-300 flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut size={14} />
              <span>Logout</span>
            </button>
          </div>
        </div>

        {/* Mobile/Tablet Horizontal Scroll Nav */}
        <div className="lg:hidden border-t border-white/6 overflow-x-auto no-scrollbar">
          <div className="flex px-3 py-2 gap-1.5 min-w-max">
            {navItems.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer transition-colors ${
                    active ? 'shadow-sm' : 'bg-[#15161A] text-zinc-400'
                  }`}
                  style={
                    active
                      ? {
                          backgroundColor: 'var(--brand-accent)',
                          color: 'var(--brand-accent-contrast)',
                        }
                      : undefined
                  }
                >
                  {item.icon}
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Desktop Sidebar + Main Content */}
      <div className="flex-1 max-w-6xl w-full mx-auto px-4 py-5 flex gap-6">
        <aside className="hidden lg:flex flex-col w-56 shrink-0 gap-1.5">
          {navItems.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                className={`w-full px-3.5 py-3 rounded-2xl text-sm font-semibold flex items-center gap-3 transition-all cursor-pointer ${
                  active ? 'shadow-md' : 'text-zinc-400 hover:bg-white/5 hover:text-white'
                }`}
                style={
                  active
                    ? {
                        backgroundColor: 'var(--brand-accent)',
                        color: 'var(--brand-accent-contrast)',
                      }
                    : undefined
                }
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        <main className="flex-1 min-w-0 pb-10">
          {section === 'overview' && <OwnerOverview onNavigateSection={setSection} />}
          {section === 'members' && <OwnerMembers />}
          {section === 'attendance' && <OwnerAttendance />}
          {section === 'plans' && <OwnerPlans />}
          {section === 'payments' && <OwnerPaymentsRenewals />}
          {section === 'insights' && <OwnerInsightsAnnouncements />}
          {section === 'branding' && <OwnerBrandingSettings />}
        </main>
      </div>
    </div>
  );
};
