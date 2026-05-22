import { create } from 'zustand';
import type { HostingEvent, AIHostingPlan } from '@hostify/types';
import { eventsApi, aiApi } from '@/lib/api';

export interface EventConfig {
  occasion: string;
  guestCount: number;
  timeAvailable: number;
  budget: number;
  cuisineType: string;
  dietaryRestrictions: string[];
  appliances: string[];
  ambianceStyle: string;
}

interface EventsState {
  events: HostingEvent[];
  currentPlan: AIHostingPlan | null;
  eventConfig: EventConfig | null;
  activeEvent: HostingEvent | null;
  isGenerating: boolean;
  isLoading: boolean;
  error: string | null;

  generatePlan: (params: Parameters<typeof aiApi.generateHostingPlan>[0]) => Promise<AIHostingPlan>;
  createEvent: (params: Parameters<typeof eventsApi.create>[0]) => Promise<HostingEvent>;
  savePlan: (params: Parameters<typeof aiApi.generateHostingPlan>[0], plan: AIHostingPlan) => Promise<HostingEvent>;
  fetchEvents: () => Promise<void>;
  fetchEvent: (id: string) => Promise<void>;
  updateStatus: (id: string, status: string) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  setCurrentPlan: (plan: AIHostingPlan | null) => void;
  setEventConfig: (config: EventConfig) => void;
  clearError: () => void;
}

export const useEventsStore = create<EventsState>()((set, get) => ({
  events: [],
  currentPlan: null,
  eventConfig: null,
  activeEvent: null,
  isGenerating: false,
  isLoading: false,
  error: null,

  generatePlan: async (params) => {
    set({ isGenerating: true, error: null });
    try {
      const plan = await aiApi.generateHostingPlan(params);
      set({ currentPlan: plan, isGenerating: false });
      return plan;
    } catch (err) {
      set({ error: (err as Error).message, isGenerating: false });
      throw err;
    }
  },

  createEvent: async (params) => {
    set({ isLoading: true, error: null });
    try {
      const event = await eventsApi.create(params);
      set((state) => ({ events: [event, ...state.events], isLoading: false }));
      return event;
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
      throw err;
    }
  },

  savePlan: async (params, plan) => {
    try {
      const event = await eventsApi.savePlan(params, plan);
      set((state) => ({ events: [event, ...state.events] }));
      return event;
    } catch {
      // Silent — plan is already in Zustand, saving to DB is best-effort
      return {} as HostingEvent;
    }
  },

  fetchEvents: async () => {
    set({ isLoading: true, error: null });
    try {
      const events = await eventsApi.list();
      set({ events, isLoading: false });
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  fetchEvent: async (id) => {
    set({ isLoading: true });
    try {
      const event = await eventsApi.get(id);
      set({ activeEvent: event, isLoading: false });
    } catch (err) {
      set({ error: (err as Error).message, isLoading: false });
    }
  },

  updateStatus: async (id, status) => {
    try {
      const updated = await eventsApi.updateStatus(id, status);
      set((state) => ({
        events: state.events.map((e) => (e.id === id ? updated : e)),
        activeEvent: state.activeEvent?.id === id ? updated : state.activeEvent,
      }));
    } catch (err) {
      set({ error: (err as Error).message });
    }
  },

  deleteEvent: async (id) => {
    try {
      await eventsApi.delete(id);
      set((state) => ({ events: state.events.filter((e) => e.id !== id) }));
    } catch (err) {
      set({ error: (err as Error).message });
    }
  },

  setCurrentPlan: (plan) => set({ currentPlan: plan }),
  setEventConfig: (config) => set({ eventConfig: config }),
  clearError: () => set({ error: null }),
}));
