export type CharityRequestStatus = 'pending' | 'approved' | 'rejected';

export type CharityCategory =
  | 'جمعية صحية وإنسانية'
  | 'مؤسسة كفالة مرضى'
  | 'جمعية إغاثية معتمدة'
  | 'وقف خيري طبي';

export interface CharityJoinRequest {
  id: string;
  requestCode: string;
  charityName: string;
  city: string;
  licenseNumber: string;
  category: CharityCategory;
  phone: string;
  email: string;
  password: string;
  submittedAt: string;
  status: CharityRequestStatus;
  reviewedAt?: string;
  accreditationCode?: string;
  rejectionReason?: string;
}

const STORAGE_KEY = 'athar_charity_requests_v1';

export const DEFAULT_CHARITY_REQUESTS: CharityJoinRequest[] = [
  {
    id: 'chr-seed-approved',
    requestCode: 'REQ-CHR-1420',
    charityName: 'جمعية العطاء الطبي الخيرية - دمشق',
    city: 'دمشق',
    licenseNumber: 'SY-MOSA-1420',
    category: 'جمعية صحية وإنسانية',
    phone: '0113342190',
    email: 'charity@athar-sy.org',
    password: '',
    submittedAt: '2026/11/10',
    status: 'approved',
    reviewedAt: '2026/11/12',
    accreditationCode: 'ATH-CHR-1420-SY',
  },
  {
    id: 'chr-seed-pending-1',
    requestCode: 'REQ-CHR-3012',
    charityName: 'جمعية الأمل للرعاية الصحية - حلب',
    city: 'حلب',
    licenseNumber: 'SY-MOSA-2841',
    category: 'مؤسسة كفالة مرضى',
    phone: '0215520914',
    email: 'info@alamal-aleppo.sy',
    password: 'password',
    submittedAt: '2026/12/23',
    status: 'pending',
  },
  {
    id: 'chr-seed-pending-2',
    requestCode: 'REQ-CHR-3019',
    charityName: 'مؤسسة نبض الخير الطبية - حمص',
    city: 'حمص',
    licenseNumber: 'SY-MOSA-3195',
    category: 'جمعية إغاثية معتمدة',
    phone: '0314418820',
    email: 'contact@nabd-alkhayr.sy',
    password: 'password',
    submittedAt: '2026/12/24',
    status: 'pending',
  },
];

export function loadCharityRequests(): CharityJoinRequest[] {
  if (typeof window === 'undefined') return DEFAULT_CHARITY_REQUESTS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_CHARITY_REQUESTS));
      return DEFAULT_CHARITY_REQUESTS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed as CharityJoinRequest[];
    }
  } catch {
    // Fallback to defaults if storage is inaccessible
  }
  return DEFAULT_CHARITY_REQUESTS;
}

export function saveCharityRequests(items: CharityJoinRequest[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent('athar-charity-requests-updated'));
  } catch {
    // Ignore storage quota issues
  }
}

export function createCharityJoinRequest(input: {
  charityName: string;
  city: string;
  licenseNumber: string;
  category: CharityCategory;
  phone: string;
  email: string;
  password: string;
}): {ok: true; request: CharityJoinRequest} | {ok: false; error: string} {
  const existing = loadCharityRequests();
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
        error: `يوجد طلب انضمام قيد المراجعة مسبقاً لهذه الجمعية برقم (${duplicate.requestCode}). يرجى انتظار موافقة الإدارة.`,
      };
    }
    if (duplicate.status === 'approved') {
      return {
        ok: false,
        error: 'هذه الجمعية معتمدة مسبقاً. يمكنك تسجيل الدخول مباشرة باستخدام بريدك الإلكتروني وكلمة المرور.',
      };
    }
    return {
      ok: false,
      error: `تم تسجيل طلب سابق برقم (${duplicate.requestCode}) وحالته مرفوض. يرجى التواصل مع الدعم أو تحديث البيانات.`,
    };
  }

  const today = new Date().toISOString().slice(0, 10).replace(/-/g, '/');
  const randomCode = Math.floor(3100 + Math.random() * 6899);
  const next: CharityJoinRequest = {
    id: `chr-${Date.now()}`,
    requestCode: `REQ-CHR-${randomCode}`,
    charityName: input.charityName.trim(),
    city: input.city,
    licenseNumber: input.licenseNumber.trim(),
    category: input.category,
    phone: input.phone.trim(),
    email: normalizedEmail,
    password: input.password,
    submittedAt: today,
    status: 'pending',
  };

  saveCharityRequests([next, ...existing]);
  return {ok: true, request: next};
}

export function verifyCharityLogin(
  identifier: string,
  password: string,
):
  | {ok: true; charity: CharityJoinRequest}
  | {ok: false; status: 'pending' | 'rejected' | 'invalid'; message: string} {
  const existing = loadCharityRequests();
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
        'لم يتم العثور على حساب جمعية بهذه البيانات. قدّم طلب انضمام وانتظر موافقة الإدارة، أو استخدم الحساب التجريبي: charity@athar-sy.org',
    };
  }

  if (match.status === 'pending') {
    return {
      ok: false,
      status: 'pending',
      message: `طلب انضمام "${match.charityName}" (${match.requestCode}) لا يزال قيد مراجعة الإدارة. يرجى انتظار الموافقة من لوحة التحكم قبل تسجيل الدخول.`,
    };
  }

  if (match.status === 'rejected') {
    const reasonText = match.rejectionReason ? ` السبب: ${match.rejectionReason}` : '';
    return {
      ok: false,
      status: 'rejected',
      message: `تم رفض طلب انضمام "${match.charityName}" (${match.requestCode}).${reasonText}`,
    };
  }

  if (match.password && match.password !== password) {
    return {
      ok: false,
      status: 'invalid',
      message: 'كلمة المرور غير صحيحة. يرجى التحقق والمحاولة مجدداً.',
    };
  }

  return {ok: true, charity: match};
}

export function updateCharityRequestStatus(
  id: string,
  status: CharityRequestStatus,
  rejectionReason?: string,
): CharityJoinRequest[] {
  const today = new Date().toISOString().slice(0, 10).replace(/-/g, '/');
  const existing = loadCharityRequests();
  const updated = existing.map((item) => {
    if (item.id !== id) return item;
    if (status === 'approved') {
      const codeNum = Math.floor(1000 + Math.random() * 8999);
      return {
        ...item,
        status: 'approved' as const,
        reviewedAt: today,
        rejectionReason: undefined,
        accreditationCode: item.accreditationCode || `ATH-CHR-${codeNum}-SY`,
      };
    }
    if (status === 'rejected') {
      return {
        ...item,
        status: 'rejected' as const,
        reviewedAt: today,
        rejectionReason: rejectionReason?.trim() || 'لم تُستوفَ متطلبات الترخيص أو الوثائق الرسمية.',
      };
    }
    return {
      ...item,
      status: 'pending' as const,
      reviewedAt: undefined,
    };
  });
  saveCharityRequests(updated);
  return updated;
}
