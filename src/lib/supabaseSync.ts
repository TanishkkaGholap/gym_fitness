import { supabase, DEMO_GYM_ID } from './supabase';
import {
  AnnouncementRecord,
  AttendanceRecord,
  DemoMemberRecord,
  GymBranding,
  MembershipPlan,
  PaymentRecord,
  RenewalRequestRecord,
  SharedDemoState,
} from '../types/fitcore';

export type SyncStatus = 'connected' | 'local_fallback';

let supabaseTablesReady = false;

/**
 * Fetches safe fictional demo data from Supabase (strictly scoped to DEMO_GYM_ID and is_demo = true).
 * Never queries or exposes private health/personal profiles without authentication.
 * Probes gym_branding once first so we don't spam 404s if schema.sql hasn't been executed yet.
 */
export async function fetchDemoStateFromSupabase(): Promise<{
  partialState: Partial<SharedDemoState>;
  status: SyncStatus;
}> {
  if (!supabase) {
    supabaseTablesReady = false;
    return { partialState: {}, status: 'local_fallback' };
  }

  try {
    const probe = await supabase
      .from('gym_branding')
      .select('gym_id')
      .eq('gym_id', DEMO_GYM_ID)
      .limit(1);

    if (probe.error) {
      supabaseTablesReady = false;
      return { partialState: {}, status: 'local_fallback' };
    }

    supabaseTablesReady = true;

    const [
      brandingRes,
      plansRes,
      membersRes,
      membershipsRes,
      attendanceRes,
      paymentsRes,
      announcementsRes,
      renewalsRes,
    ] = await Promise.all([
      supabase.from('gym_branding').select('*').eq('gym_id', DEMO_GYM_ID).eq('is_demo', true).maybeSingle(),
      supabase.from('membership_plans').select('*').eq('gym_id', DEMO_GYM_ID).eq('is_demo', true).order('price_inr', { ascending: true }),
      supabase.from('members').select('*').eq('gym_id', DEMO_GYM_ID).eq('is_demo', true),
      supabase.from('memberships').select('*').eq('gym_id', DEMO_GYM_ID).eq('is_demo', true),
      supabase.from('attendance').select('*').eq('gym_id', DEMO_GYM_ID).eq('is_demo', true),
      supabase.from('payments').select('*').eq('gym_id', DEMO_GYM_ID).eq('is_demo', true),
      supabase.from('announcements').select('*').eq('gym_id', DEMO_GYM_ID).eq('is_demo', true).order('created_at', { ascending: false }),
      supabase.from('renewal_requests').select('*').eq('gym_id', DEMO_GYM_ID).eq('is_demo', true).order('requested_at', { ascending: false }),
    ]);

    if (brandingRes.error || plansRes.error) {
      return { partialState: {}, status: 'local_fallback' };
    }

    const partial: Partial<SharedDemoState> = {};

    if (brandingRes.data) {
      partial.branding = {
        gymId: DEMO_GYM_ID,
        gymName: brandingRes.data.gym_name,
        tagline: brandingRes.data.tagline || 'Train Simple. Stay Consistent.',
        logoUrl: brandingRes.data.logo_url || '',
        logoPreset: brandingRes.data.logo_preset || 'zap',
        accentColor: brandingRes.data.accent_color || '#C5FA35',
        phone: brandingRes.data.phone || '',
        email: brandingRes.data.email || '',
        address: brandingRes.data.address || '',
        openingHours: brandingRes.data.opening_hours || '',
      };
    }

    if (plansRes.data && plansRes.data.length > 0) {
      partial.plans = plansRes.data.map((p: any): MembershipPlan => ({
        id: p.id,
        gymId: DEMO_GYM_ID,
        name: p.name,
        durationDays: p.duration_days,
        priceInr: p.price_inr,
        badge: p.badge || undefined,
        features: Array.isArray(p.features) ? p.features : [],
        isActive: p.is_active,
      }));
    }

    if (attendanceRes.data) {
      partial.attendance = attendanceRes.data.map((a: any): AttendanceRecord => ({
        id: a.id,
        gymId: DEMO_GYM_ID,
        memberId: a.member_id,
        memberName: a.member_name,
        date: a.attendance_date,
        checkInTime: a.check_in_time,
      }));
    }

    if (membersRes.data && membersRes.data.length > 0) {
      const mshipMap = new Map<string, any>();
      (membershipsRes.data || []).forEach((ms: any) => mshipMap.set(ms.member_id, ms));
      const planMap = new Map<string, MembershipPlan>();
      (partial.plans || []).forEach((pl) => planMap.set(pl.id, pl));

      const attByMember = new Map<string, string[]>();
      (partial.attendance || []).forEach((att) => {
        const list = attByMember.get(att.memberId) || [];
        list.push(att.date);
        attByMember.set(att.memberId, list);
      });

      partial.members = membersRes.data.map((m: any): DemoMemberRecord => {
        const ms = mshipMap.get(m.id);
        const plan = ms ? planMap.get(ms.plan_id) : undefined;
        const dates = (attByMember.get(m.id) || []).sort().reverse();
        return {
          id: m.id,
          gymId: DEMO_GYM_ID,
          fullName: m.full_name,
          email: m.email,
          phone: m.phone || '',
          planId: ms?.plan_id || 'plan-monthly',
          planName: plan?.name || 'Monthly Starter',
          startDate: ms?.start_date || new Date().toISOString().slice(0, 10),
          expiryDate: ms?.expiry_date || new Date().toISOString().slice(0, 10),
          paymentStatus: ms?.payment_status || 'paid',
          lastAttendedDate: dates[0] || null,
          streakDays: dates.length > 0 ? Math.min(dates.length + 2, 14) : 0,
          goalSummary: m.goal_summary || 'Stay fit',
          reminderMessage: m.reminder_message || undefined,
        };
      });
    }

    if (paymentsRes.data) {
      partial.payments = paymentsRes.data.map((p: any): PaymentRecord => ({
        id: p.id,
        gymId: DEMO_GYM_ID,
        memberId: p.member_id,
        memberName: p.member_name,
        planName: p.plan_name,
        amountInr: p.amount_inr,
        status: p.status,
        method: p.method,
        date: p.payment_date,
      }));
    }

    if (announcementsRes.data) {
      partial.announcements = announcementsRes.data.map((a: any): AnnouncementRecord => ({
        id: a.id,
        gymId: DEMO_GYM_ID,
        title: a.title,
        message: a.message,
        category: a.category,
        createdAt: String(a.created_at).slice(0, 10),
      }));
    }

    if (renewalsRes.data) {
      partial.renewalRequests = renewalsRes.data.map((r: any): RenewalRequestRecord => ({
        id: r.id,
        gymId: DEMO_GYM_ID,
        memberId: r.member_id,
        memberName: r.member_name,
        currentPlanId: r.current_plan_id,
        currentPlanName: r.current_plan_name,
        requestedAt: String(r.requested_at).slice(0, 10),
        status: r.status,
      }));
    }

    return { partialState: partial, status: 'connected' };
  } catch {
    return { partialState: {}, status: 'local_fallback' };
  }
}

export async function syncBrandingToSupabase(branding: GymBranding): Promise<void> {
  if (!supabase || !supabaseTablesReady) return;
  try {
    await supabase.from('gym_branding').upsert(
      {
        gym_id: DEMO_GYM_ID,
        gym_name: branding.gymName,
        tagline: branding.tagline,
        logo_url: branding.logoUrl,
        logo_preset: branding.logoPreset,
        accent_color: branding.accentColor,
        phone: branding.phone,
        email: branding.email,
        address: branding.address,
        opening_hours: branding.openingHours,
        is_demo: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'gym_id' }
    );
  } catch {
    // Graceful no-op in offline/uninitialized demo mode
  }
}

export async function syncDemoMemberToSupabase(member: DemoMemberRecord): Promise<void> {
  if (!supabase || !supabaseTablesReady) return;
  try {
    await supabase.from('members').upsert(
      {
        id: member.id,
        gym_id: DEMO_GYM_ID,
        full_name: member.fullName,
        email: member.email,
        phone: member.phone,
        goal_summary: member.goalSummary,
        reminder_message: member.reminderMessage || null,
        is_demo: true,
      },
      { onConflict: 'id' }
    );
    await supabase.from('memberships').upsert(
      {
        id: `mship-${member.id}`,
        gym_id: DEMO_GYM_ID,
        member_id: member.id,
        plan_id: member.planId,
        start_date: member.startDate,
        expiry_date: member.expiryDate,
        payment_status: member.paymentStatus,
        is_demo: true,
      },
      { onConflict: 'id' }
    );
  } catch {
    // Graceful fallback
  }
}

export async function syncAttendanceToSupabase(record: AttendanceRecord): Promise<void> {
  if (!supabase || !supabaseTablesReady) return;
  try {
    await supabase.from('attendance').upsert(
      {
        id: record.id,
        gym_id: DEMO_GYM_ID,
        member_id: record.memberId,
        member_name: record.memberName,
        attendance_date: record.date,
        check_in_time: record.checkInTime,
        is_demo: true,
      },
      { onConflict: 'member_id,attendance_date' }
    );
  } catch {
    // Graceful fallback
  }
}

export async function syncPlanToSupabase(plan: MembershipPlan): Promise<void> {
  if (!supabase || !supabaseTablesReady) return;
  try {
    await supabase.from('membership_plans').upsert(
      {
        id: plan.id,
        gym_id: DEMO_GYM_ID,
        name: plan.name,
        duration_days: plan.durationDays,
        price_inr: plan.priceInr,
        badge: plan.badge || null,
        features: plan.features,
        is_active: plan.isActive,
        is_demo: true,
      },
      { onConflict: 'id' }
    );
  } catch {
    // Graceful fallback
  }
}

export async function syncPaymentToSupabase(payment: PaymentRecord): Promise<void> {
  if (!supabase || !supabaseTablesReady) return;
  try {
    await supabase.from('payments').upsert(
      {
        id: payment.id,
        gym_id: DEMO_GYM_ID,
        member_id: payment.memberId,
        member_name: payment.memberName,
        plan_name: payment.planName,
        amount_inr: payment.amountInr,
        status: payment.status,
        method: payment.method,
        payment_date: payment.date,
        is_demo: true,
      },
      { onConflict: 'id' }
    );
  } catch {
    // Graceful fallback
  }
}

export async function syncAnnouncementToSupabase(ann: AnnouncementRecord): Promise<void> {
  if (!supabase || !supabaseTablesReady) return;
  try {
    await supabase.from('announcements').upsert(
      {
        id: ann.id,
        gym_id: DEMO_GYM_ID,
        title: ann.title,
        message: ann.message,
        category: ann.category,
        is_demo: true,
      },
      { onConflict: 'id' }
    );
  } catch {
    // Graceful fallback
  }
}

export async function syncRenewalToSupabase(req: RenewalRequestRecord): Promise<void> {
  if (!supabase || !supabaseTablesReady) return;
  try {
    await supabase.from('renewal_requests').upsert(
      {
        id: req.id,
        gym_id: DEMO_GYM_ID,
        member_id: req.memberId,
        member_name: req.memberName,
        current_plan_id: req.currentPlanId,
        current_plan_name: req.currentPlanName,
        status: req.status,
        is_demo: true,
      },
      { onConflict: 'id' }
    );
  } catch {
    // Graceful fallback
  }
}
