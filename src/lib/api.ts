import { supabase } from './supabase';
import { DailyLog, FarmSetup } from '@/store/farmStore';

export const purairApi = {
  async saveBatch(logs: DailyLog[]) {
    const { error } = await supabase
      .from('daily_logs')
      .upsert(logs.map(l => ({
        date: l.date,
        eggs_produced: l.eggsProduced,
        eggs_sold: l.eggsSold,
        eggs_broken: l.eggsBroken,
        eggs_expired: l.eggsExpired,
        eggs_returned: l.eggsReturned,
        egg_price: l.eggPrice,
        feed_consumed: l.feedConsumed,
        mortality: l.mortality,
        temp_avg: l.tempAvg,
        humidity_avg: l.humidityAvg,
        immunity_score: l.immunityScore,
        wholesale_price: l.wholesalePrice
      })));
    return !error;
  },

  async saveSetup(setup: FarmSetup) {
    const { error } = await supabase
      .from('farm_setup')
      .upsert({
        name: setup.name,
        breed: setup.breed,
        bird_count: setup.birdCount,
        storage_capacity: setup.storageCapacity
      });
    return !error;
  },

  async fetchLogs(): Promise<DailyLog[]> {
    const { data, error } = await supabase
      .from('daily_logs')
      .select('*')
      .order('date', { ascending: true });
    
    if (error) return [];
    
    return data.map((l: any) => ({
      id: l.id || `log-${l.date}`,
      date: l.date,
      eggsProduced: Number(l.eggs_produced),
      eggsSold: Number(l.eggs_sold),
      eggsBroken: Number(l.eggs_broken),
      eggsStored: 0,
      eggsExpired: Number(l.eggs_expired),
      eggsReturned: Number(l.eggs_returned),
      eggPrice: Number(l.egg_price),
      feedConsumed: Number(l.feed_consumed),
      mortality: Number(l.mortality),
      tempAvg: Number(l.temp_avg),
      humidityAvg: Number(l.humidity_avg),
      immunityScore: Number(l.immunity_score),
      wholesalePrice: Number(l.wholesale_price),
      bodyWeight: 0,
      ammonia: 0,
      ventilationScore: 0,
      demandScore: 0
    }));
  },

  parseOperationalFile(content: string, type: 'csv' | 'json'): DailyLog[] {
    const logs: DailyLog[] = [];
    try {
      if (type === 'json') return JSON.parse(content);
      
      const lines = content.split('\n').filter(l => l.trim().length > 0);
      if (lines.length < 2) return [];

      const headers = lines[0].split(',').map(h => h.trim().toLowerCase().replace(/[^a-z0-9]/g, ''));
      
      const getIdx = (keys: string[]) => {
        for (const k of keys) {
          const idx = headers.findIndex(h => h.includes(k));
          if (idx !== -1) return idx;
        }
        return -1;
      };

      const iDate = getIdx(['date', 'time', 'day']);
      const iEggsProd = getIdx(['produced', 'eggs', 'yield']);
      const iEggsSold = getIdx(['sold', 'sales']);
      const iEggsBroken = getIdx(['broken', 'damage', 'waste']);
      const iPrice = getIdx(['price', 'eggprice', 'rate']);
      const iWholesale = getIdx(['wholesale', 'market']);
      const iFeed = getIdx(['feed', 'consumed']);
      const iMortality = getIdx(['mortality', 'deaths', 'dead']);
      const iTemp = getIdx(['temp', 'temperature']);
      const iHumidity = getIdx(['humidity', 'moisture']);
      const iImmunity = getIdx(['immunity', 'health']);

      for (let i = 1; i < lines.length; i++) {
        const parts = lines[i].split(',').map(p => p.trim());
        if (parts.length < headers.length) continue;
        
        // Provide standard fallbacks if data is missing, but prioritize actual columns
        const produced = iEggsProd !== -1 ? parseInt(parts[iEggsProd]) || 0 : 0;
        const sold = iEggsSold !== -1 ? parseInt(parts[iEggsSold]) || 0 : Math.floor(produced * 0.9);
        const price = iPrice !== -1 ? parseFloat(parts[iPrice]) || 6.5 : 6.5;
        
        logs.push({
          id: `log-ingested-${Date.now()}-${i}`,
          date: iDate !== -1 ? parts[iDate] : new Date(Date.now() - (lines.length - i)*86400000).toISOString().split('T')[0],
          eggsProduced: produced,
          eggsSold: sold,
          eggsBroken: iEggsBroken !== -1 ? parseInt(parts[iEggsBroken]) || 0 : Math.floor(produced * 0.05),
          eggsStored: produced - sold, // computed
          eggsExpired: 0,
          eggsReturned: 0,
          eggPrice: price,
          feedConsumed: iFeed !== -1 ? parseFloat(parts[iFeed]) || 120 : produced * 0.12,
          mortality: iMortality !== -1 ? parseInt(parts[iMortality]) || 0 : 1,
          tempAvg: iTemp !== -1 ? parseFloat(parts[iTemp]) || 28.5 : 28.5,
          humidityAvg: iHumidity !== -1 ? parseFloat(parts[iHumidity]) || 65 : 65,
          immunityScore: iImmunity !== -1 ? parseFloat(parts[iImmunity]) || 85 : 85,
          wholesalePrice: iWholesale !== -1 ? parseFloat(parts[iWholesale]) || price * 0.8 : price * 0.8,
          bodyWeight: 1.9,
          ammonia: 10,
          ventilationScore: 80,
          demandScore: 70
        });
      }
      
      // Sort by date ascending
      logs.sort((a, b) => a.date.localeCompare(b.date));
      
    } catch (e) {
      console.error("Purair-Forge ERROR: Synthesis engine failure.", e);
    }
    return logs;
  }
};
