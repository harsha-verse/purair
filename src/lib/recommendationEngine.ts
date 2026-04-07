import { DailyLog, FarmSetup, Forecast, Recommendation } from '@/store/farmStore';

const generateId = () => Math.random().toString(36).substr(2, 9);

export function generateDynamicRecommendations(
  logs: DailyLog[],
  farm: FarmSetup | null,
  forecasts: Forecast[]
): Recommendation[] {
  if (!farm || logs.length === 0) return [];

  const recommendations: Recommendation[] = [];
  const latest = logs[logs.length - 1];
  const prev = logs.length > 1 ? logs[logs.length - 2] : null;
  const last7 = logs.slice(-7);
  const now = new Date().toISOString();

  // --- Heat / Cold Stress ---
  if (latest.tempAvg > 35) {
    recommendations.push({
      id: generateId(), type: 'alert', urgency: 'critical',
      title: `Heat stress risk: ${latest.tempAvg.toFixed(1)}°C`,
      description: `Temperature is dangerously high. Increase ventilation and water supply immediately. Production may drop 10-15%.`,
      reason: `Current temp ${latest.tempAvg.toFixed(1)}°C exceeds 35°C safe threshold`,
      timestamp: now,
    });
  } else if (latest.tempAvg > 32) {
    recommendations.push({
      id: generateId(), type: 'alert', urgency: 'high',
      title: `Elevated temperature: ${latest.tempAvg.toFixed(1)}°C`,
      description: `Temperature is above optimal range. Monitor flock behavior and ensure adequate cooling.`,
      reason: `Temp ${latest.tempAvg.toFixed(1)}°C above 32°C optimal max`,
      timestamp: now,
    });
  } else if (latest.tempAvg < 18) {
    recommendations.push({
      id: generateId(), type: 'alert', urgency: 'medium',
      title: `Cold stress risk: ${latest.tempAvg.toFixed(1)}°C`,
      description: `Temperatures dropping. Birds will increase feed consumption to stay warm, worsening FCR. Provide supplemental heating.`,
      reason: `Temp ${latest.tempAvg.toFixed(1)}°C below 20°C optimal min`,
      timestamp: now,
    });
  }

  // --- Humidity & Respiratory Risk ---
  if (latest.humidityAvg > 80) {
    recommendations.push({
      id: generateId(), type: 'alert', urgency: 'high',
      title: `High humidity: ${latest.humidityAvg}%`,
      description: `Excessive moisture detected. High risk of wet litter and respiratory diseases like Coryza. Maximize ventilation.`,
      reason: `Humidity ${latest.humidityAvg}% exceeds 75% acceptable threshold`,
      timestamp: now,
    });
  } else if (latest.humidityAvg < 30) {
    recommendations.push({
      id: generateId(), type: 'alert', urgency: 'medium',
      title: `Low humidity: ${latest.humidityAvg}%`,
      description: `Air is too dry. Can cause dusty environment and respiratory irritation. Consider misting logic.`,
      reason: `Humidity ${latest.humidityAvg}% below 40% optimal min`,
      timestamp: now,
    });
  }

  // --- Mortality spike ---
  const avgMortality = last7.reduce((s, l) => s + l.mortality, 0) / last7.length;
  if (latest.mortality > avgMortality * 2 && latest.mortality > 3) {
    recommendations.push({
      id: generateId(), type: 'alert', urgency: 'critical',
      title: `Mortality spike: ${latest.mortality} deaths today`,
      description: `Today's mortality is ${((latest.mortality / avgMortality - 1) * 100).toFixed(0)}% above 7-day average. Schedule vet inspection.`,
      reason: `7-day avg mortality: ${avgMortality.toFixed(1)}, today: ${latest.mortality}`,
      timestamp: now,
    });
  }

  // --- Production drop + forecast ---
  if (prev && latest.eggsProduced < prev.eggsProduced * 0.9) {
    const dropPct = ((1 - latest.eggsProduced / prev.eggsProduced) * 100).toFixed(1);
    let cause = 'Unknown cause';
    if (latest.tempAvg > 33) cause = 'Likely heat stress';
    else if (latest.mortality > avgMortality * 1.5) cause = 'Elevated mortality';
    else if (latest.feedConsumed < prev.feedConsumed * 0.85) cause = 'Reduced feed intake';
    else if (latest.immunityScore < 60) cause = 'Low immunity score';

    recommendations.push({
      id: generateId(), type: 'alert', urgency: 'high',
      title: `Production dropped ${dropPct}%`,
      description: `${cause}. Production fell from ${prev.eggsProduced} to ${latest.eggsProduced}.`,
      reason: `Day-over-day decline: ${dropPct}%. ${cause}`,
      timestamp: now,
    });
  }

  // --- LSTM forecast drop ---
  if (forecasts.length > 0 && latest) {
    const tomorrowPred = forecasts[0].predicted;
    if (tomorrowPred < latest.eggsProduced * 0.9) {
      const dropPct = ((1 - tomorrowPred / latest.eggsProduced) * 100).toFixed(1);
      recommendations.push({
        id: generateId(), type: 'alert', urgency: 'high',
        title: `Forecast: ${dropPct}% production drop tomorrow`,
        description: `Model predicts ${tomorrowPred} eggs vs today's ${latest.eggsProduced}. ${forecasts[0].reason}`,
        reason: `Forecast confidence: ${forecasts[0].confidence}%. Anomaly score: ${(forecasts[0].anomalyScore * 100).toFixed(0)}%`,
        timestamp: now,
      });
    }
  }

  // --- Sell / Hold based on price + storage ---
  const avgPrice7 = last7.reduce((s, l) => s + l.eggPrice, 0) / last7.length;
  const priceAboveAvg = latest.eggPrice > avgPrice7 * 1.05;
  const storagePct = farm.storageCapacity > 0 ? (latest.eggsStored / farm.storageCapacity) * 100 : 0;

  if (priceAboveAvg && latest.eggsStored > 50) {
    recommendations.push({
      id: generateId(), type: 'sell', urgency: 'high',
      title: `Sell ${latest.eggsStored} stored eggs now`,
      description: `Market price ₹${latest.eggPrice.toFixed(1)} is ${((latest.eggPrice / avgPrice7 - 1) * 100).toFixed(1)}% above 7-day average. Maximize revenue.`,
      reason: `Price ₹${latest.eggPrice.toFixed(1)}/egg vs 7-day avg ₹${avgPrice7.toFixed(1)}`,
      timestamp: now,
    });
  } else if (!priceAboveAvg && storagePct < 60 && latest.demandScore > 60) {
    const priceRising = last7.length >= 3 && last7[last7.length - 1].eggPrice > last7[last7.length - 3].eggPrice;
    if (priceRising) {
      recommendations.push({
        id: generateId(), type: 'hold', urgency: 'medium',
        title: `Hold ${latest.eggsStored} eggs — price rising`,
        description: `Price trend is upward. Storage at ${storagePct.toFixed(0)}%. Demand score ${latest.demandScore}/100.`,
        reason: `3-day price trend: ₹${last7[last7.length - 3]?.eggPrice.toFixed(1)} → ₹${latest.eggPrice.toFixed(1)}`,
        timestamp: now,
      });
    }
  }

  // --- Storage overload ---
  if (storagePct > 80) {
    const atRisk = Math.floor(latest.eggsStored * 0.15);
    recommendations.push({
      id: generateId(), type: 'alert', urgency: 'high',
      title: `Storage ${storagePct.toFixed(0)}% full`,
      description: `Clear old stock to avoid spoilage. ~${atRisk} eggs at expiry risk. Consider immediate sell.`,
      reason: `${latest.eggsStored} of ${farm.storageCapacity} capacity used`,
      timestamp: now,
    });
  }

  // --- Spoilage + falling price → sell immediately ---
  const priceFalling = last7.length >= 3 && last7[last7.length - 1].eggPrice < last7[last7.length - 3].eggPrice;
  if (priceFalling && storagePct > 50 && latest.eggsExpired > 3) {
    recommendations.push({
      id: generateId(), type: 'sell', urgency: 'critical',
      title: 'Sell stored eggs immediately',
      description: `Price is falling and ${latest.eggsExpired} eggs expired today. Avoid further spoilage loss.`,
      reason: `Price declining + ${latest.eggsExpired} expired + storage ${storagePct.toFixed(0)}%`,
      timestamp: now,
    });
  }

  // --- Feed optimization ---
  const fcr = latest.feedConsumed / (latest.eggsProduced || 1);
  const targetFcr = 0.12; // kg feed per egg benchmark
  if (fcr > targetFcr * 1.15 && latest.eggsProduced > 0) {
    recommendations.push({
      id: generateId(), type: 'action', urgency: 'medium',
      title: `Reduce feed by ${((fcr / targetFcr - 1) * 100).toFixed(0)}%`,
      description: `Feed conversion ratio ${fcr.toFixed(3)} vs target ${targetFcr}. Optimize feed mix for better efficiency.`,
      reason: `FCR ${fcr.toFixed(3)} exceeds benchmark ${targetFcr} by ${((fcr / targetFcr - 1) * 100).toFixed(0)}%`,
      timestamp: now,
    });
  }

  // --- Weight Deviation ---
  if (latest.bodyWeight < 1.6) {
    recommendations.push({
      id: generateId(), type: 'action', urgency: 'high',
      title: `Underweight Flock: ${latest.bodyWeight}kg`,
      description: `Average weight is critically low. This will immediately impact egg size. Revise feed composition (higher protein/energy density).`,
      reason: `Weight ${latest.bodyWeight}kg vs 1.8kg standard`,
      timestamp: now,
    });
  }

  // --- Wholesale Arbitrage ---
  if (latest.wholesalePrice > latest.eggPrice * 0.95 && latest.eggsStored > 100) {
    recommendations.push({
      id: generateId(), type: 'sell', urgency: 'high',
      title: 'Wholesale Arbitrage Opportunity',
      description: `Wholesale bids (₹${latest.wholesalePrice.toFixed(2)}) are extremely close to localized retail rates. Execute immediate bulk liquidation to save transport operational cost.`,
      reason: `Wholesale bid at ${((latest.wholesalePrice / latest.eggPrice) * 100).toFixed(1)}% of retail price.`,
      timestamp: now,
    });
  }

  // --- Demand Scarcity Matrix ---
  if (latest.demandScore > 85 && storagePct < 25) {
    recommendations.push({
      id: generateId(), type: 'hold', urgency: 'medium',
      title: 'Market Scarcity - Withhold Supply',
      description: `Regional demand is spiking (${latest.demandScore}/100) but your local inventory is low (${storagePct.toFixed(0)}%). Consider withholding immediate fulfillment to demand a premium markup tomorrow.`,
      reason: `Demand score ${latest.demandScore}/100 vs tight storage ${storagePct.toFixed(0)}%`,
      timestamp: now,
    });
  }

  // --- Ammonia and Ventilation warning ---
  if (latest.ammonia > 20) {
    recommendations.push({
      id: generateId(), type: 'alert', urgency: latest.ammonia > 30 ? 'critical' : 'high',
      title: `High ammonia: ${latest.ammonia.toFixed(1)} ppm`,
      description: `Ammonia above ${latest.ammonia > 30 ? '30' : '20'} ppm threshold. Improve ventilation and litter management.`,
      reason: `Ammonia ${latest.ammonia.toFixed(1)} ppm. Safe range: <20 ppm`,
      timestamp: now,
    });
  }

  if (latest.ventilationScore < 60 && latest.ammonia > 15) {
    recommendations.push({
      id: generateId(), type: 'alert', urgency: 'critical',
      title: `Ventilation Failure Risk`,
      description: `Ventilation efficiency is degraded (${latest.ventilationScore}%) while ammonia is climbing (${latest.ammonia} ppm). Immediate air quality flush required.`,
      reason: `Ventilation score ${latest.ventilationScore}% + Ammonia ${latest.ammonia} ppm`,
      timestamp: now,
    });
  }

  // --- Low immunity ---
  if (latest.immunityScore < 60) {
    recommendations.push({
      id: generateId(), type: 'action', urgency: 'high',
      title: `Low immunity score: ${latest.immunityScore}%`,
      description: `Flock immunity below 60%. Consider vitamin supplements and vaccination schedule review.`,
      reason: `Immunity ${latest.immunityScore}% vs recommended >70%`,
      timestamp: now,
    });
  }

  // --- Breakage rate ---
  const breakageRate = latest.eggsProduced > 0 ? (latest.eggsBroken / latest.eggsProduced) * 100 : 0;
  if (breakageRate > 4) {
    recommendations.push({
      id: generateId(), type: 'action', urgency: 'medium',
      title: `High breakage rate: ${breakageRate.toFixed(1)}%`,
      description: `${latest.eggsBroken} of ${latest.eggsProduced} eggs broken. Check handling procedures and equipment.`,
      reason: `Breakage ${breakageRate.toFixed(1)}% exceeds 4% benchmark`,
      timestamp: now,
    });
  }

  // Sort by urgency
  const urgencyOrder = { critical: 0, high: 1, medium: 2, low: 3 };
  recommendations.sort((a, b) => urgencyOrder[a.urgency] - urgencyOrder[b.urgency]);

  return recommendations;
}
