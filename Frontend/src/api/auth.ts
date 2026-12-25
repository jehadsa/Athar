import type {AuthenticatedUser, AuthRole} from '../components/LoginPage';
import {api, tokenStore} from './client';

interface ApiUser {
  name: string;
  email: string;
  phone: string | null;
  role: {name: string};
}

const ROLES: Record<string, AuthRole> = {
  donor: 'donor',
  patient: 'patient',
  charity: 'charity',
  medical_facility: 'hospital',
  admin: 'admin',
};

function toUser(user: ApiUser): AuthenticatedUser {
  const role = ROLES[user.role.name];
  if (!role) throw new Error('لا توجد بوابة لهذا النوع من الحسابات بعد.');
  return {name: user.name, identifier: user.email, email: user.email, phone: user.phone ?? undefined, role};
}

async function startSession(path: string, body: object, remember: boolean) {
  const {user, token} = await api<{user: ApiUser; token: string}>(path, body);
  const mapped = toUser(user);
  tokenStore.set(token, remember);
  return mapped;
}

export const login = (email: string, password: string, remember: boolean) =>
  startSession('/auth/login', {email, password}, remember);

export const register = (data: object, remember: boolean) =>
  startSession('/auth/register', data, remember);

export const submitJoinRequest = (data: object) => api<{id: number}>('/join-requests', data);

export async function restoreSession(): Promise<AuthenticatedUser | null> {
  if (!tokenStore.get()) return null;
  try {
    return toUser(await api<ApiUser>('/me'));
  } catch (error) {
    if ((error as {status?: number}).status === 401) tokenStore.clear();
    return null;
  }
}

export async function logout() {
  try {
    await api('/logout', {});
  } catch {
    // الجلسة تُمسح محلياً في كل الأحوال
  }
  tokenStore.clear();
}
