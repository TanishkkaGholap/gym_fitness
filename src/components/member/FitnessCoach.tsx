import React, { useState } from 'react';
import { ArrowRight, Bot, Send, ShieldCheck } from 'lucide-react';
import { useFitcore } from '../../context/FitcoreContext';
import { answerCoachQuestion, CoachReply } from '../../lib/coachEngine';
import { getMondayBasedDayIndex } from '../../lib/dateUtils';

interface ChatMessage {
  id: string;
  sender: 'coach' | 'user';
  text: string;
  reply?: CoachReply;
}

const SUGGESTED_QUESTIONS = [
  'What should I train today?',
  'What should I eat today?',
  'How do I perform this exercise?',
  'How can I build muscle?',
  'What can I eat instead of paneer?',
  'How can I improve my gym consistency?',
];

interface FitnessCoachProps {
  onNavigateTab: (tab: 'home' | 'workout' | 'food' | 'progress' | 'coach') => void;
}

export const FitnessCoach: React.FC<FitnessCoachProps> = ({ onNavigateTab }) => {
  const { session, memberState, todayNutrition, memberStreak } = useFitcore();
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const firstName = session?.fullName.split(' ')[0] || 'there';
    return [
      {
        id: 'welcome-coach',
        sender: 'coach',
        text: `Hey ${firstName}! I’m your built-in rule-based FITCORE Coach. Ask me about today’s workout, Indian meal swaps, exercise form, or building a gym habit.`,
      },
    ];
  });

  if (!session || !memberState || !todayNutrition) return null;

  const todayWorkout =
    memberState.weeklyPlan[getMondayBasedDayIndex()] || memberState.weeklyPlan[0];

  const askQuestion = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };

    const reply = answerCoachQuestion(trimmed, {
      user: session,
      profile: memberState.profile,
      todayWorkout,
      todayNutrition,
      streakDays: memberStreak,
    });

    const coachMsg: ChatMessage = {
      id: `c-${Date.now() + 1}`,
      sender: 'coach',
      text: reply.text,
      reply,
    };

    setMessages((prev) => [...prev, userMsg, coachMsg]);
    setInput('');
  };

  return (
    <div className="flex flex-col h-[calc(100vh-165px)] min-h-[460px] animate-fade-up">
      {/* Honest Rule-Based Coach Header */}
      <div className="bg-[#15161A] border border-white/10 rounded-2xl p-3.5 mb-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--brand-accent)',
              color: 'var(--brand-accent-contrast)',
            }}
          >
            <Bot size={20} />
          </div>
          <div>
            <h1 className="font-display font-bold text-base leading-tight">
              Built-in Rule-Based Coach
            </h1>
            <p className="text-[11px] text-zinc-400 flex items-center gap-1 mt-0.5">
              <ShieldCheck size={12} style={{ color: 'var(--brand-accent)' }} />
              <span>Personalised from your profile • No external AI</span>
            </p>
          </div>
        </div>
      </div>

      {/* Suggested Questions Strip */}
      <div className="flex gap-2 overflow-x-auto pb-2.5 shrink-0 no-scrollbar">
        {SUGGESTED_QUESTIONS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => askQuestion(q)}
            className="px-3.5 py-2 rounded-full bg-[#15161A] border border-white/10 hover:border-[var(--brand-accent)] text-xs font-medium text-zinc-200 whitespace-nowrap cursor-pointer transition-colors"
          >
            {q}
          </button>
        ))}
      </div>

      {/* Chat Thread */}
      <div className="flex-1 overflow-y-auto space-y-3 pr-1 py-2">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.sender === 'user'
                  ? 'font-semibold'
                  : 'bg-[#15161A] border border-white/10 text-zinc-100'
              }`}
              style={
                msg.sender === 'user'
                  ? {
                      backgroundColor: 'var(--brand-accent)',
                      color: 'var(--brand-accent-contrast)',
                    }
                  : undefined
              }
            >
              <p>{msg.text}</p>

              {msg.reply?.highlights && msg.reply.highlights.length > 0 && (
                <ul className="mt-2.5 space-y-1.5 border-t border-white/10 pt-2.5 text-xs text-zinc-300">
                  {msg.reply.highlights.map((h, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span
                        className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0"
                        style={{ backgroundColor: 'var(--brand-accent)' }}
                      />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              )}

              {msg.reply?.actionLabel && msg.reply?.actionTab && (
                <button
                  type="button"
                  onClick={() => onNavigateTab(msg.reply!.actionTab!)}
                  className="mt-3 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{msg.reply.actionLabel}</span>
                  <ArrowRight size={13} />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Input Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          askQuestion(input);
        }}
        className="pt-2 flex items-center gap-2 shrink-0"
      >
        <input
          type="text"
          placeholder="Ask about today's workout, meals, or form..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          className="flex-1 h-12 px-4 rounded-2xl bg-[#15161A] border border-white/12 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[var(--brand-accent)]"
        />
        <button
          type="submit"
          className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 cursor-pointer"
          style={{
            backgroundColor: 'var(--brand-accent)',
            color: 'var(--brand-accent-contrast)',
          }}
          aria-label="Send question"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
};
