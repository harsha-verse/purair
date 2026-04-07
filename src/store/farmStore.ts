import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { generateDynamicRecommendations } from '@/lib/recommendationEngine';
import { generateForecasts } from '@/lib/forecastEngine';

export interface FarmSetup {
  name: string;
  birdCount: number;
  breed: string;
  ageWeeks: number;
  feedPrice: number;
  storageCapacity: number;
  location: string;
  inputMode: 'quick' | 'advanced';
}

export interface DailyLog {
  id: string;
  date: string;
  eggsProduced: number;
  eggsSold: number;
  eggsBroken: number;
  eggsStored: number;
  eggsExpired: number;
  eggsReturned: number;
  mortality: number;
  feedConsumed: number;
  bodyWeight: number;
  immunityScore: number;
  tempAvg: number;
  humidityAvg: number;
  ammonia: number;
  ventilationScore: number;
  eggPrice: number;
  wholesalePrice: number;
  demandScore: number;
}

export interface Forecast {
  date: string;
  predicted: number;
  confidence: number;
  anomalyScore: number;
  reason: string;
}

export interface Recommendation {
  id: string;
  type: 'sell' | 'hold' | 'alert' | 'action';
  title: string;
  description: string;
  urgency: 'low' | 'medium' | 'high' | 'critical';
  reason: string;
  timestamp: string;
}

export interface WeatherConfig {
  apiKey: string;
  latitude: string;
  longitude: string;
  refreshInterval: number; // minutes
  lastFetched: string | null;
}

interface FarmState {
  isSetupComplete: boolean;
  farm: FarmSetup | null;
  dailyLogs: DailyLog[];
  forecasts: Forecast[];
  recommendations: Recommendation[];
  weatherConfig: WeatherConfig;
  setupFarm: (farm: FarmSetup) => void;
  addDailyLog: (log: DailyLog) => void;
  addBulkLogs: (logs: DailyLog[]) => void;
  setForecasts: (f: Forecast[]) => void;
  addRecommendation: (r: Recommendation) => void;
  refreshIntelligence: () => void;
  setWeatherConfig: (config: Partial<WeatherConfig>) => void;
  getLatestLog: () => DailyLog | null;
  getTodayProfit: () => { revenue: number; loss: number; feedCost: number; netProfit: number };
}

const generateId = () => Math.random().toString(36).substr(2, 9);

// Dummy data removed. Input files mandate real data.

export const useFarmStore = create<FarmState>()(
  persist(
    (set, get) => ({
      isSetupComplete: false,
      farm: null,
      dailyLogs: [],
      forecasts: [],
      recommendations: [],
      weatherConfig: { apiKey: '', latitude: '', longitude: '', refreshInterval: 30, lastFetched: null },
      setupFarm: (farm) => {
        set({ farm, isSetupComplete: true, dailyLogs: [], forecasts: [], recommendations: [] });
      },
      addDailyLog: (log) => {
        set((s) => ({ dailyLogs: [...s.dailyLogs, log] }));
        setTimeout(() => get().refreshIntelligence(), 0);
      },
      addBulkLogs: (newLogs) => {
        set((s) => {
          const existing = new Map(s.dailyLogs.map(l => [l.date, l]));
          newLogs.forEach(l => existing.set(l.date, l));
          const merged = Array.from(existing.values()).sort((a, b) => a.date.localeCompare(b.date));
          return { dailyLogs: merged };
        });
        setTimeout(() => get().refreshIntelligence(), 0);
      },
      setForecasts: (f) => set({ forecasts: f }),
      addRecommendation: (r) => set((s) => ({ recommendations: [...s.recommendations, r] })),
      refreshIntelligence: () => {
        const { dailyLogs, farm } = get();
        if (!farm) return;
        const forecasts = generateForecasts(dailyLogs);
        const recommendations = generateDynamicRecommendations(dailyLogs, farm, forecasts);
        set({ forecasts, recommendations });
      },
      setWeatherConfig: (config) => set((s) => ({ weatherConfig: { ...s.weatherConfig, ...config } })),
      getLatestLog: () => {
        const logs = get().dailyLogs;
        return logs.length > 0 ? logs[logs.length - 1] : null;
      },
      getTodayProfit: () => {
        const log = get().getLatestLog();
        const farm = get().farm;
        if (!log || !farm) return { revenue: 0, loss: 0, feedCost: 0, netProfit: 0 };
        
        const revenue = (log.eggsSold || 0) * (log.eggPrice || 0);
        const feedCost = (log.feedConsumed || 0) * (farm.feedPrice || 42);
        const spoilage = (log.eggsExpired || 0) * (log.eggPrice || 0);
        const physicalLoss = ((log.eggsBroken || 0) * (log.eggPrice || 0)) + ((log.mortality || 0) * 200);
        
        const totalLoss = physicalLoss + spoilage;
        const netProfit = revenue - feedCost - totalLoss;
        
        return { revenue, loss: totalLoss, feedCost, netProfit };
      },
    }),
    { name: 'purair-farm-os-v4' }
  )
);
