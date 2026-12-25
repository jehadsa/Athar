import {MedicalCase, RegionKey, SpecialtyKey, SYRIAN_GOVERNORATES} from '../data/atharData';
import {api} from './client';

interface ApiCase {
  id: number;
  case_number: string;
  title: string;
  description: string | null;
  required_amount: string;
  collected_amount: string;
  deadline: string | null;
  case_category: {name: string} | null;
  medical_facility: {name: string; city: string} | null;
}

export interface PublicStats {
  total_donated: number;
  funded_cases: number;
}

const SPECIALTIES: [RegExp, SpecialtyKey, string][] = [
  [/قلب/, 'heart', 'favorite'],
  [/ورم|أورام|سرطان/, 'oncology', 'oncology'],
  [/كلى|كلي|غسيل/, 'dialysis', 'water_drop'],
  [/عين|عيون|بصر/, 'eyes', 'visibility'],
  [/أطفال/, 'pediatrics', 'child_care'],
  [/سمع|أذن/, 'hearing', 'hearing'],
];

function toCase(item: ApiCase, index: number): MedicalCase {
  const category = item.case_category?.name ?? 'حالة طبية';
  const match = SPECIALTIES.find(([pattern]) => pattern.test(category));
  const raised = Number(item.collected_amount);
  const target = Number(item.required_amount);
  const days = item.deadline ? (new Date(item.deadline).getTime() - Date.now()) / 86_400_000 : Infinity;
  const priority =
    raised / target >= 0.8 ? 'nearly_completed' : days <= 7 ? 'critical' : days <= 30 ? 'urgent' : '';
  const region = (SYRIAN_GOVERNORATES.find((g) => g.label === item.medical_facility?.city)?.key ??
    '') as RegionKey;

  return {
    id: String(item.id),
    code: `#${item.case_number}`,
    title: item.title,
    description: item.description ?? '',
    specialty: match?.[1] ?? '',
    specialtyLabel: category,
    specialtyIcon: match?.[2] ?? 'local_hospital',
    region,
    hospital: item.medical_facility?.name ?? '',
    urgencyLabel: priority === 'critical' ? 'حالة حرجة' : priority === 'urgent' ? 'عاجلة' : 'حالة معتمدة',
    urgencyTone: priority === 'critical' ? 'error' : 'tertiary',
    isPulsing: priority === 'critical',
    priority,
    raised,
    target,
    presets: [50000, 100000, 500000],
    progressBarClass: 'bg-secondary',
    remainingTone: priority === 'critical' ? 'error' : 'secondary',
    imageUrl: '',
    imageAlt: item.title,
    featured: index < 3,
  };
}

export async function fetchCases(): Promise<MedicalCase[]> {
  const items: ApiCase[] = [];
  let page = 1;
  let last = 1;
  do {
    const res = await api<{data: ApiCase[]; last_page: number}>(`/public/cases?page=${page}`);
    items.push(...res.data);
    last = res.last_page;
  } while (++page <= Math.min(last, 10));
  return items.map(toCase);
}

export const fetchStats = () => api<PublicStats>('/public/stats');

/** ينشئ التبرع ثم يؤكده عبر بوابة الدفع التجريبية، ويعيد رقم السند */
export async function donate(caseId: string, amount: number, method: string): Promise<string> {
  const reference = `ATH-REC-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  const donation = await api<{id: number}>('/donations', {
    medical_case_id: Number(caseId),
    amount,
    payment_method: method,
    transaction_reference: reference,
  });
  await api(`/donations/${donation.id}/complete`, {});
  return reference;
}
