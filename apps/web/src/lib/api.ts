import axios, { type AxiosError, type AxiosInstance, type AxiosRequestConfig } from 'axios';
import type {
  AIHostingPlan,
  AIPlatingAnalysis,
  AIIngredientScan,
  HostingEvent,
  OccasionTemplate,
  ApiResponse,
  User,
} from '@hostify/types';

// ─── Base Client ──────────────────────────────────────────────────────────────

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000/api/v1';

const client: AxiosInstance = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// Attach JWT from localStorage on every request
client.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('hostify_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Normalise error responses + auto-logout on 401
client.interceptors.response.use(
  (res) => res,
  (err: AxiosError<{ message?: string }>) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      localStorage.removeItem('hostify_token');
      localStorage.removeItem('hostify-auth');
      const isAuthPage = ['/signin', '/signup'].some((p) => window.location.pathname.startsWith(p));
      if (!isAuthPage) window.location.href = `/signin?redirect=${encodeURIComponent(window.location.pathname)}`;
    }
    const message = err.response?.data?.message ?? err.message ?? 'An error occurred';
    return Promise.reject(new Error(message));
  },
);

// Helper to unwrap { success, data } envelope
function unwrap<T>(response: { data: ApiResponse<T> }): T {
  if (!response.data.success) throw new Error(response.data.error ?? 'API error');
  return response.data.data as T;
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export const authApi = {
  register: async (name: string, email: string, password: string) => {
    const res = await client.post<ApiResponse<{ user: User; token: string }>>('/auth/register', {
      name, email, password,
    });
    return unwrap(res);
  },

  login: async (email: string, password: string) => {
    const res = await client.post<ApiResponse<{ user: User; token: string }>>('/auth/login', {
      email, password,
    });
    return unwrap(res);
  },

  me: async () => {
    const res = await client.get<ApiResponse<User>>('/users/me');
    return unwrap(res);
  },
};

// ─── AI ───────────────────────────────────────────────────────────────────────

export const aiApi = {
  generateHostingPlan: async (params: {
    occasion: string;
    guestCount: number;
    timeAvailable: number;
    budget: number;
    cuisineType: string;
    dietaryRestrictions: string[];
    appliances: string[];
    ambianceStyle: string;
    specialRequests?: string;
  }): Promise<AIHostingPlan> => {
    const res = await client.post<ApiResponse<AIHostingPlan>>('/ai/hosting-plan', params);
    return unwrap(res);
  },

  analyzePlating: async (imageFile: File): Promise<AIPlatingAnalysis> => {
    const formData = new FormData();
    formData.append('image', imageFile);
    const res = await client.post<ApiResponse<AIPlatingAnalysis>>(
      '/ai/plating-analysis',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return unwrap(res);
  },

  scanIngredients: async (imageFile: File, params?: { guestCount?: number; preferredCuisine?: string }): Promise<AIIngredientScan> => {
    const formData = new FormData();
    formData.append('image', imageFile);
    if (params?.guestCount) formData.append('guestCount', String(params.guestCount));
    if (params?.preferredCuisine) formData.append('preferredCuisine', params.preferredCuisine);
    const res = await client.post<ApiResponse<AIIngredientScan>>(
      '/ai/ingredient-scan',
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return unwrap(res);
  },

  getMealSuggestions: async (ingredients: string[], guestCount: number, timeAvailable: number) => {
    const res = await client.post('/ai/meal-suggestions', { ingredients, guestCount, timeAvailable });
    return unwrap(res);
  },

  generateAmbiance: async (occasionType: string, guestCount: number, style: string) => {
    const res = await client.post('/ai/ambiance', { occasionType, guestCount, style });
    return unwrap(res);
  },
};

// ─── Events ───────────────────────────────────────────────────────────────────

export const eventsApi = {
  create: async (params: Parameters<typeof aiApi.generateHostingPlan>[0]): Promise<HostingEvent> => {
    const res = await client.post<ApiResponse<HostingEvent>>('/events', params);
    return unwrap(res);
  },

  savePlan: async (
    params: Parameters<typeof aiApi.generateHostingPlan>[0],
    plan: AIHostingPlan,
  ): Promise<HostingEvent> => {
    const res = await client.post<ApiResponse<HostingEvent>>('/events/save-plan', { params, plan });
    return unwrap(res);
  },

  list: async (): Promise<HostingEvent[]> => {
    const res = await client.get<ApiResponse<HostingEvent[]>>('/events');
    return unwrap(res);
  },

  get: async (id: string): Promise<HostingEvent> => {
    const res = await client.get<ApiResponse<HostingEvent>>(`/events/${id}`);
    return unwrap(res);
  },

  updateStatus: async (id: string, status: string): Promise<HostingEvent> => {
    const res = await client.patch<ApiResponse<HostingEvent>>(`/events/${id}/status`, { status });
    return unwrap(res);
  },

  submitFeedback: async (id: string, feedback: object) => {
    const res = await client.post(`/events/${id}/feedback`, feedback);
    return unwrap(res);
  },

  delete: async (id: string) => {
    await client.delete(`/events/${id}`);
  },
};

// ─── Occasions ────────────────────────────────────────────────────────────────

export const occasionsApi = {
  list: async (filter?: { difficulty?: string }): Promise<OccasionTemplate[]> => {
    const res = await client.get<ApiResponse<OccasionTemplate[]>>('/occasions', { params: filter });
    return unwrap(res);
  },

  get: async (id: string): Promise<OccasionTemplate> => {
    const res = await client.get<ApiResponse<OccasionTemplate>>(`/occasions/${id}`);
    return unwrap(res);
  },

  trending: async (): Promise<OccasionTemplate[]> => {
    const res = await client.get<ApiResponse<OccasionTemplate[]>>('/occasions/trending');
    return unwrap(res);
  },
};

// ─── Payments ─────────────────────────────────────────────────────────────────

export const paymentsApi = {
  createOrder: async (tier: string, yearly = false) => {
    const res = await client.post('/payments/create-order', { tier, yearly });
    return unwrap(res);
  },

  verify: async (orderId: string, paymentId: string, signature: string, tier: string) => {
    const res = await client.post('/payments/verify', { orderId, paymentId, signature, tier });
    return unwrap(res);
  },
};

// ─── Users ────────────────────────────────────────────────────────────────────

export const usersApi = {
  stats: async () => {
    const res = await client.get('/users/me/stats');
    return unwrap(res);
  },
  updatePreferences: async (prefs: object) => {
    const res = await client.patch('/users/me', prefs);
    return unwrap(res);
  },
};

export default client;
