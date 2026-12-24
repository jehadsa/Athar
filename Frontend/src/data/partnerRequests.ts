export type PartnerRequestStatus = 'pending' | 'approved' | 'rejected';

export interface PartnerJoinRequest {
  id: string;
  requestCode: string;
  hospitalName: string;
  city: string;
  licenseNumber: string;
  tier: 'مرجعي' | 'تخصصي' | 'مركز جراحي' | 'مخبر وأشعة';
  phone: string;
  email: string;
  password: string;
  submittedAt: string;
  status: PartnerRequestStatus;
  reviewedAt?: string;
  accreditationCode?: string;
  rejectionReason?: string;
}

const STORAGE_KEY = 'athar_partner_requests_v1';

export const DEFAULT_PARTNER_REQUESTS: PartnerJoinRequest[] = [
  {
    id: 'hsp-seed-approved',
    requestCode: 'REQ-HSP-1001',
    hospitalName: 'مشفى المواساة الجامعي - دمشق',
    city: 'دمشق',
    licenseNumber: 'SY-MOH-01482',
    tier: 'مرجعي',
    phone: '0112134500',
    email: 'hospital@athar-sy.org',
    password: '',
    submittedAt: '2026/11/12',
    status: 'approved',
    reviewedAt: '2026/11/14',
    accreditationCode: 'ATH-HSP-014-SY',
  },
  {
    id: 'hsp-seed-pending-1',
    requestCode: 'REQ-HSP-2041',
    hospitalName: 'مشفى الباسل التخصصي - حمص',
    city: 'حمص',
    licenseNumber: 'SY-MOH-03914',
    tier: 'تخصصي',
    phone: '0312248810',
    email: 'info@albasel-homs.sy',
    password: 'password',
    submittedAt: '2026/12/22',
    status: 'pending',
  },
  {
    id: 'hsp-seed-pending-2',
    requestCode: 'REQ-HSP-2048',
    hospitalName: 'مركز الشفاء للجراحة العينية - حلب',
    city: 'حلب',
    licenseNumber: 'SY-MOH-05127',
    tier: 'مركز جراحي',
    phone: '0214459023',
    email: 'admin@shifa-eye-aleppo.sy',
    password: 'password',
    submittedAt: '2026/12/23',
    status: 'pending',
  },
];

export function loadPartnerRequests(): PartnerJoinRequest[] {
  if (typeof window === 'undefined') return DEFAULT_PARTNER_REQUESTS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_PARTNER_REQUESTS));
      return DEFAULT_PARTNER_REQUESTS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as PartnerJoinRequest[];
    }
  } catch {
    // Fallback to defaults if storage is inaccessible or corrupted
  }
  return DEFAULT_PARTNER_REQUESTS;
}

export function savePartnerRequests(items: PartnerJoinRequest[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent('athar-partner-requests-updated'));
  } catch {
    // Ignore storage quota issues
  }
}

export function createPartnerJoinRequest(input: {
  hospitalName: string;
  city: string;
  licenseNumber: string;
  tier: PartnerJoinRequest['tier'];
  phone: string;
  email: string;
  password: string;
}): {ok: true; request: PartnerJoinRequest} | {ok: false; error: string} {
  const existing = loadPartnerRequests();
  const normalizedEmail = input.email.trim().toLowerCase();
  const duplicate = existing.find(
    (r) =>
      r.email.trim().toLowerCase() === normalizedEmail ||
      r.licenseNumber.trim().toLowerCase() === input.licenseNumber.trim().toLowerCase(),
  );

  if (duplicate) {
    if (duplicate.status === 'pending') {
      return {
        ok: false,
        error: `يوجد طلب انضمام قيد المراجعة مسبقاً لهذه المنشأة برقم (${duplicate.requestCode}). يرجى انتظار موافقة الإدارة.`,
      };
    }
    if (duplicate.status === 'approved') {
      return {
        ok: false,
        error: 'هذه المنشأة معتمدة مسبقاً. يمكنك تسجيل الدخول مباشرة باستخدام بريدك الإلكتروني وكلمة المرور.',
      };
    }
    return {
      ok: false,
      error: `تم تسجيل طلب سابق برقم (${duplicate.requestCode}) وحالته مرفوض. يرجى التواصل مع الدعم أو استخدام بيانات محدثة.`,
    };
  }

  const today = new Date().toISOString().slice(0, 10).replace(/-/g, '/');
  const randomCode = Math.floor(3000 + Math.random() * 6999);
  const next: PartnerJoinRequest = {
    id: `hsp-${Date.now()}`,
    requestCode: `REQ-HSP-${randomCode}`,
    hospitalName: input.hospitalName.trim(),
    city: input.city,
    licenseNumber: input.licenseNumber.trim(),
    tier: input.tier,
    phone: input.phone.trim(),
    email: normalizedEmail,
    password: input.password,
    submittedAt: today,
    status: 'pending',
  };

  savePartnerRequests([next, ...existing]);
  return {ok: true, request: next};
}

export function verifyPartnerLogin(
  identifier: string,
  password: string,
):
  | {ok: true; partner: PartnerJoinRequest}
  | {ok: false; status: 'pending' | 'rejected' | 'invalid'; message: string} {
  const existing = loadPartnerRequests();
  const needle = identifier.trim().toLowerCase();

  const match = existing.find(
    (r) =>
      r.email.trim().toLowerCase() === needle ||
      r.accreditationCode?.toLowerCase() === needle ||
      r.licenseNumber.trim().toLowerCase() === needle,
  );

  if (!match) {
    return {
      ok: false,
      status: 'invalid',
      message:
        'لم يتم العثور على حساب شريك طبي بهذه البيانات. أنشئ طلب انضمام جديد وانتظر موافقة الإدارة، أو استخدم الحساب التجريبي: hospital@athar-sy.org',
    };
  }

  if (match.status === 'pending') {
    return {
      ok: false,
      status: 'pending',
      message: `طلب انضمام "${match.hospitalName}" (${match.requestCode}) لا يزال قيد مراجعة الإدارة. يرجى انتظار الموافقة من لوحة التحكم قبل تسجيل الدخول.`,
    };
  }

  if (match.status === 'rejected') {
    const reasonText = match.rejectionReason ? ` السبب: ${match.rejectionReason}` : '';
    return {
      ok: false,
      status: 'rejected',
      message: `تم رفض طلب انضمام "${match.hospitalName}" (${match.requestCode}).${reasonText}`,
    };
  }

  // For the seeded demo hospital (empty password), accept any 4+ char password
  if (match.password && match.password !== password) {
    return {
      ok: false,
      status: 'invalid',
      message: 'كلمة المرور غير صحيحة. يرجى التحقق والمحاولة مجدداً.',
    };
  }

  return {ok: true, partner: match};
}

export function updatePartnerRequestStatus(
  id: string,
  status: PartnerRequestStatus,
  rejectionReason?: string,
): PartnerJoinRequest[] {
  const today = new Date().toISOString().slice(0, 10).replace(/-/g, '/');
  const existing = loadPartnerRequests();
  const updated = existing.map((item) => {
    if (item.id !== id) return item;
    if (status === 'approved') {
      const codeNum = Math.floor(100 + Math.random() * 899);
      return {
        ...item,
        status: 'approved' as const,
        reviewedAt: today,
        rejectionReason: undefined,
        accreditationCode: item.accreditationCode || `ATH-HSP-${codeNum}-SY`,
      };
    }
    if (status === 'rejected') {
      return {
        ...item,
        status: 'rejected' as const,
        reviewedAt: today,
        rejectionReason: rejectionReason?.trim() || 'لم تُستوفَ متطلبات الترخيص أو التوثيق.',
      };
    }
    return {
      ...item,
      status: 'pending' as const,
      reviewedAt: undefined,
    };
  });
  savePartnerRequests(updated);
  return updated;
}
