import {api} from './client';

export interface JoinRequestRow {
  id: number;
  type: 'charity' | 'medical_facility';
  name: string;
  license_number: string;
  city: string;
  address: string;
  phone: string;
  email: string;
  status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

// الباك يرجع 15 طلباً بكل صفحة، لذلك نجلب كل الصفحات
export async function fetchJoinRequests(): Promise<JoinRequestRow[]> {
  const rows: JoinRequestRow[] = [];
  let page = 1;
  let lastPage = 1;
  do {
    const res = await api<{data: JoinRequestRow[]; last_page: number}>(`/join-requests?page=${page}`);
    rows.push(...res.data);
    lastPage = res.last_page;
    page++;
  } while (page <= lastPage);
  return rows;
}

export const approveJoinRequest = (id: string) =>
  api<JoinRequestRow>(`/join-requests/${id}/approve`, undefined, 'POST');

export const rejectJoinRequest = (id: string) =>
  api<JoinRequestRow>(`/join-requests/${id}/reject`, undefined, 'POST');
