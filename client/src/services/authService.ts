import type { ApiResponse } from '@/types/api';
import type {
  AuthUserResponse,
  LoginPayload,
  LogoutResponse,
  RegisterPayload,
} from '@/types/auth';
import { apiRequest } from './apiClient';

export function registerAccount(
  payload: RegisterPayload
): Promise<ApiResponse<AuthUserResponse>> {
  return apiRequest<AuthUserResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function loginAccount(payload: LoginPayload): Promise<ApiResponse<AuthUserResponse>> {
  return apiRequest<AuthUserResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function logoutAccount(): Promise<ApiResponse<LogoutResponse>> {
  return apiRequest<LogoutResponse>('/auth/logout', {
    method: 'POST',
  });
}

export function fetchCurrentUser(): Promise<ApiResponse<AuthUserResponse>> {
  return apiRequest<AuthUserResponse>('/auth/me', {
    method: 'GET',
  });
}
