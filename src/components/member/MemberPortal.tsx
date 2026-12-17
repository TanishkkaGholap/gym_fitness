import React, { useState } from 'react';
import {
  Bot,
  Dumbbell,
  Home,
  TrendingUp,
  User,
  Utensils,
} from 'lucide-react';
import { useFitcore } from '../../context/FitcoreContext';
import { BrandLogo } from '../BrandLogo';
import { OnboardingFlow } from '../OnboardingFlow';
import { MemberHome } from './MemberHome';
import { WorkoutPlanner } from './WorkoutPlanner';
import { NutritionPlanner } from './NutritionPlanner';
import { ProgressTracker } from './ProgressTracker';
import { FitnessCoach } from './FitnessCoach';
import { MemberProfile } from './MemberProfile';

type MemberTab = 'home' | 'workout' | 'food' | 'progress' | 'coach';

export const MemberPortal: React.FC = () => {
  const { session, sharedDemo, memberState } = useFitcore();
  const [activeTab, setActiveTab] = useState<MemberTab>('home');
  const [showProfile, setShowProfile] = useState(false);
  const [editingOnboarding, setEditingOnboarding] = useState(false);

  if (!session || !memberState) return null;

  // Show one-time onboarding if not completed yet or if user clicked "Edit Answers"
  if (!memberState.profile.completed || editingOnboarding) {
    return (
      <OnboardingFlow
        initialProfile={memberState.profile}
        isEditing={editingOnboarding}
        onCancelEdit={() => setEditingOnboarding(false)}
      />
    );
  }

  const navItems: { id: MemberTab; label: string; icon: React.ReactNode }[] = [
    { id: 'home', label: 'Home', icon: <Home size={20} /> },
    { id: 'workout', label: 'Workout', icon: <Dumbbell size={20} /> },
    { id: 'food', label: 'Food', icon: <Utensils size={20} /> },
    { id: 'progress', label: 'Progress', icon: <TrendingUp size={20} /> },
    { id: 'coach', label: 'Coach', icon: <Bot size={20} /> },
  ];

  return (
    <div className="min-h-screen bg-[#0B0B0D] text-white flex flex-col">
      {/* Top Bar */}
      <header className="sticky top-0 z-20 bg-[#0B0B0D]/90 backdrop-blur-md border-b border-white/8">
        <div className="max-w-2xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <BrandLogo branding={sharedDemo.branding} size="sm" />

          <button
            type="button"
            onClick={() => setShowProfile((p) => !p)}
            className="h-10 pl-2.5 pr-3.5 rounded-full bg-[#15161A] border border-white/12 hover:border-white/25 flex items-center gap-2 cursor-pointer transition-colors"
            aria-label="Open Profile & Membership"
          >
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold"
              style={{
                backgroundColor: 'var(--brand-accent)',
                color: 'var(--brand-accent-contrast)',
              }}
            >
              {session.fullName.charAt(0).toUpperCase()}
            </div>
            <span className="text-xs font-semibold text-zinc-200 hidden sm:inline">
              Profile
            </span>
            <User size={14} className="text-zinc-400 sm:hidden" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-4 pb-24">
        {showProfile ? (
          <MemberProfile
            onBack={() => setShowProfile(false)}
            onEditOnboarding={() => {
              setShowProfile(false);
              setEditingOnboarding(true);
            }}
          />
        ) : activeTab === 'home' ? (
          <MemberHome
            onNavigateTab={(t) => setActiveTab(t)}
            onOpenProfile={() => setShowProfile(true)}
          />
        ) : activeTab === 'workout' ? (
          <WorkoutPlanner />
        ) : activeTab === 'food' ? (
          <NutritionPlanner />
        ) : activeTab === 'progress' ? (
          <ProgressTracker />
        ) : (
          <FitnessCoach onNavigateTab={(t) => setActiveTab(t)} />
        )}
      </main>

      {/* Bottom Navigation Bar */}
      {!showProfile && (
        <nav
          aria-label="Member navigation"
          className="fixed bottom-0 inset-x-0 z-30 bg-[#0E0F12]/95 backdrop-blur-lg border-t border-white/10 pb-safe"
        >
          <div className="max-w-2xl mx-auto px-2 py-2 grid grid-cols-5 gap-1">
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-2 rounded-2xl flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                    active ? 'bg-white/8' : 'text-zinc-400 hover:text-zinc-200'
                  }`}
                  style={active ? { color: 'var(--brand-accent)' } : undefined}
                >
                  {item.icon}
                  <span className="text-[11px] font-semibold">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
};
