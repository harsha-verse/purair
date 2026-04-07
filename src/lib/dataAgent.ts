import { DailyLog, FarmSetup } from '@/store/farmStore';

export interface IntelligenceUnit {
  id: string;
  type: 'financial' | 'biological' | 'market' | 'risk';
  vector: string;
  score: number;
  description: string;
  actionRequired: boolean;
}

export interface IntelligencePak {
  timestamp: string;
  healthIndex: number; // 0-100
  monetaryEfficiency: number; // 0-100
  riskVectors: IntelligenceUnit[];
  summary: string;
}

/**
 * PURAIR Data Agent: The 'Brain' of the Intelligence OS.
 * This synthesizes raw operational logs into high-fidelity B2B Intelligence.
 */
export const synthesizeIntelligence = (logs: DailyLog[], farm: FarmSetup | null): IntelligencePak => {
  const latest = logs[logs.length - 1];
  if (!latest || !farm) {
    return {
      timestamp: new Date().toISOString(),
      healthIndex: 0,
      monetaryEfficiency: 0,
      riskVectors: [],
      summary: "Awaiting ignition. No data detected.",
    };
  }

  // 1. Calculate Health Index (Biological Layer)
  const mortalityScore = Math.max(0, 100 - (latest.mortality * 10));
  const immunityImpact = latest.immunityScore * 0.5;
  const healthIndex = Math.min(100, Math.round((mortalityScore + immunityImpact)));

  // 2. Calculate Monetary Efficiency (Profit Layer)
  // Formula: (Sold / Produced) * profit_margin_efficiency
  const yieldEfficiency = (latest.eggsSold / latest.eggsProduced) * 100;
  const monetaryEfficiency = Math.round(yieldEfficiency * 0.95); // Factoring in overhead

  // 3. Risk Vectors
  const riskVectors: IntelligenceUnit[] = [];

  // Spoilage Risk
  if (latest.eggsExpired > farm.storageCapacity * 0.05) {
    riskVectors.push({
      id: 'R1',
      type: 'risk',
      vector: 'SPOILAGE_LEAK',
      score: 85,
      description: 'Critical expiration detected in storage layer. FIFO rotation failure.',
      actionRequired: true,
    });
  }

  // Market Arbitrage
  if (latest.eggPrice > latest.wholesalePrice * 1.2) {
    riskVectors.push({
      id: 'A1',
      type: 'market',
      vector: 'RETAIL_ARBITRAGE',
      score: 92,
      description: 'Retail price spread exceeding 20%. Advise immediate direct-to-market liquidation.',
      actionRequired: false,
    });
  }

  // Summary Generation
  const summary = `System synthesized at ${new Date().toLocaleTimeString()}. Barn health is ${healthIndex > 80 ? 'optimal' : 'volatile'}. Profit markers showing ${monetaryEfficiency}% efficiency.`;

  return {
    timestamp: new Date().toISOString(),
    healthIndex,
    monetaryEfficiency,
    riskVectors,
    summary,
  };
};

/**
 * Simulates a B2B Intelligence Pak export.
 */
export const exportB2BPak = (pak: IntelligencePak) => {
  console.log("Generating B2B Intelligence Pak...", pak);
  // In a real app, this would use jspdf or a backend endpoint to generate a report.
  return JSON.stringify(pak, null, 2);
};
