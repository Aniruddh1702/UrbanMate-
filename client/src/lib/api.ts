import {
  ApiResponseSuccess,
  ApiResponseError,
  CityDTO,
  CollegeDTO,
  AccommodationListingDTO,
  AccommodationFilterQuery,
  ServiceListingDTO,
  ServiceFilterQuery,
  SavedItemDTO,
  AIChatRequestDTO,
  AIChatResponseDTO,
  TransportRouteDTO,
  UserDTO,
  AuthResponseData,
  StudentProfileDTO,
} from '@urbanmate/shared';

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL ||
  (typeof window !== 'undefined' ? '/api/v1' : 'http://localhost:5000/api/v1');

class ApiError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE}${endpoint}`;
  const headers = new Headers(options.headers);

  if (!headers.has('Content-Type') && !(options.body instanceof FormData)) {
    headers.set('Content-Type', 'application/json');
  }

  // Inject token if stored in localStorage
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('urbanmate_token');
    if (token && !headers.has('Authorization')) {
      headers.set('Authorization', `Bearer ${token}`);
    }
  }

  const response = await fetch(url, {
    ...options,
    headers,
    credentials: 'include', // for cookies
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok || !data.success) {
    const err = data as ApiResponseError;
    throw new ApiError(
      err?.error?.code || 'UNKNOWN_ERROR',
      err?.error?.message || 'An unexpected error occurred',
      err?.error?.details
    );
  }

  return (data as ApiResponseSuccess<T>).data;
}

export const api = {
  auth: {
    login: (credentials: { email: string; password: string }) =>
      request<AuthResponseData>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(credentials),
      }),
    register: (payload: { email: string; password: string; fullName: string }) =>
      request<AuthResponseData>('/auth/register', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    getMe: () => request<UserDTO>('/auth/me'),
    logout: () => request<{ message: string }>('/auth/logout', { method: 'POST' }),
    requestOtp: (email: string) =>
      request<{ message: string; demoCode?: string }>('/auth/request-otp', {
        method: 'POST',
        body: JSON.stringify({ email }),
      }),
    verifyOtp: (payload: { email: string; otp: string }) =>
      request<{ resetToken: string; message: string }>('/auth/verify-otp', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    resetPassword: (payload: { email: string; newPassword: string; resetToken?: string }) =>
      request<{ message: string }>('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
  },
  profile: {
    get: () => request<StudentProfileDTO>('/profile'),
    update: (data: Partial<StudentProfileDTO>) =>
      request<StudentProfileDTO>('/profile', {
        method: 'PUT',
        body: JSON.stringify(data),
      }),
  },
  locations: {
    getCities: () => request<CityDTO[]>('/cities'),
    getColleges: (cityId?: string) =>
      request<CollegeDTO[]>(`/colleges${cityId ? `?cityId=${cityId}` : ''}`),
  },
  accommodations: {
    search: (filters: Partial<AccommodationFilterQuery> = {}) => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, val]) => {
        if (val !== undefined && val !== null) {
          params.append(key, String(val));
        }
      });
      return request<AccommodationListingDTO[]>(`/accommodations?${params.toString()}`);
    },
    getById: (id: string) => request<AccommodationListingDTO>(`/accommodations/${id}`),
    compare: (listingIds: string[]) =>
      request<AccommodationListingDTO[]>('/accommodations/compare', {
        method: 'POST',
        body: JSON.stringify({ listingIds }),
      }),
  },
  services: {
    search: (filters: Partial<ServiceFilterQuery> = {}) => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, val]) => {
        if (val !== undefined && val !== null) {
          params.append(key, String(val));
        }
      });
      return request<ServiceListingDTO[]>(`/services?${params.toString()}`);
    },
  },
  saved: {
    getAll: () => request<SavedItemDTO[]>('/saved'),
    save: (itemType: 'accommodation' | 'service', itemId: string) =>
      request<{ message: string; saved: boolean }>('/saved', {
        method: 'POST',
        body: JSON.stringify({ itemType, itemId }),
      }),
    remove: (itemType: 'accommodation' | 'service', itemId: string) =>
      request<{ message: string; saved: boolean }>(`/saved/${itemType}/${itemId}`, {
        method: 'DELETE',
      }),
  },
  transport: {
    getGuidance: (collegeId: string, originLocality?: string) => {
      const params = new URLSearchParams({ collegeId });
      if (originLocality) params.append('originLocality', originLocality);
      return request<TransportRouteDTO[]>(`/transport?${params.toString()}`);
    },
  },
  ai: {
    chat: (payload: AIChatRequestDTO) =>
      request<AIChatResponseDTO>('/ai/chat', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    chatStream: async (
      payload: AIChatRequestDTO,
      onToken: (token: string) => void,
      onDone: (data: AIChatResponseDTO) => void,
      onError: (err: any) => void
    ) => {
      try {
        const url = `${API_BASE}/ai/chat/stream`;
        const headers: Record<string, string> = {
          'Content-Type': 'application/json',
        };
        if (typeof window !== 'undefined') {
          const token = localStorage.getItem('urbanmate_token');
          if (token) headers['Authorization'] = `Bearer ${token}`;
        }
        const response = await fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify(payload),
          credentials: 'include',
        });
        if (!response.ok || !response.body) {
          throw new Error('Stream request failed');
        }
        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const rawJson = line.slice(6);
              try {
                const chunk = JSON.parse(rawJson);
                if (chunk.type === 'token') {
                  onToken(chunk.data);
                } else if (chunk.type === 'done') {
                  onDone(chunk.data);
                } else if (chunk.type === 'error') {
                  onError(new Error(chunk.data));
                }
              } catch {}
            }
          }
        }
      } catch (error) {
        onError(error);
      }
    },
    getConfig: () => request<{ hasLiveKey: boolean; provider: string }>('/ai/config'),
    configureKey: (apiKey: string, provider: 'gemini' | 'groq' | 'openai' = 'gemini') =>
      request<{ message: string; provider: string }>('/ai/configure-key', {
        method: 'POST',
        body: JSON.stringify({ apiKey, provider }),
      }),
  },
};
