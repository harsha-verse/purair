import { DailyLog, Forecast } from '@/store/farmStore';

/**
 * Client-side forecast engine using moving average + regression.
 * Falls back gracefully when no LSTM backend is available.
 */
export function generateForecasts(logs: DailyLog[]): Forecast[] {
  if (logs.length < 7) return [];
  
  const recent = logs.slice(-30);
  const productions = recent.map(l => l.eggsProduced);
  const tempAvgs = recent.map(l => l.tempAvg);
  const mortalities = recent.map(l => l.mortality);
  
  // Calculate moving averages
  const ma7 = movingAverage(productions, 7);
  const ma14 = movingAverage(productions, 14);
  
  // Linear regression for trend
  const trend = linearRegression(productions.slice(-14));
  
  // Temperature impact factor
  const avgTemp = tempAvgs.slice(-7).reduce((s, t) => s + t, 0) / 7;
  const tempFactor = avgTemp > 35 ? 0.92 : avgTemp > 33 ? 0.96 : avgTemp < 20 ? 0.95 : 1.0;
  
  // Mortality impact
  const avgMortality = mortalities.slice(-7).reduce((s, m) => s + m, 0) / 7;
  const mortalityFactor = avgMortality > 5 ? 0.95 : avgMortality > 3 ? 0.97 : 1.0;
  
  const baseProduction = ma7[ma7.length - 1] || productions[productions.length - 1];
  
  const forecasts: Forecast[] = [];
  for (let i = 1; i <= 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() + i);
    
    // Combine MA + trend + environmental factors
    const trendAdjust = trend.slope * i;
    const predicted = Math.round(
      (baseProduction + trendAdjust) * tempFactor * mortalityFactor
    );
    
    // Confidence decreases with distance
    const baseConfidence = 90;
    const variance = calculateVariance(productions.slice(-14));
    const cv = Math.sqrt(variance) / (baseProduction || 1);
    const confidence = Math.max(50, Math.round(baseConfidence - i * 3 - cv * 100));
    
    // Anomaly score based on deviation from MA
    const deviation = Math.abs(predicted - (ma14[ma14.length - 1] || predicted)) / (baseProduction || 1);
    const anomalyScore = Math.min(1, deviation + (avgTemp > 35 ? 0.15 : 0) + (avgMortality > 5 ? 0.1 : 0));
    
    // Generate reason
    let reason = 'Based on historical trend and moving average';
    if (tempFactor < 1) reason = `Heat stress impact (${avgTemp.toFixed(1)}°C avg) reducing output`;
    else if (mortalityFactor < 1) reason = `Elevated mortality (${avgMortality.toFixed(1)}/day) affecting flock size`;
    else if (trend.slope < -5) reason = 'Declining production trend detected';
    else if (trend.slope > 5) reason = 'Upward production momentum';
    else if (i === 1) reason = 'Normal production expected based on recent patterns';
    
    forecasts.push({
      date: d.toISOString().split('T')[0],
      predicted: Math.max(0, predicted),
      confidence,
      anomalyScore,
      reason,
    });
  }
  
  return forecasts;
}

function movingAverage(data: number[], window: number): number[] {
  const result: number[] = [];
  for (let i = 0; i < data.length; i++) {
    const start = Math.max(0, i - window + 1);
    const slice = data.slice(start, i + 1);
    result.push(slice.reduce((s, v) => s + v, 0) / slice.length);
  }
  return result;
}

function linearRegression(data: number[]): { slope: number; intercept: number } {
  const n = data.length;
  if (n < 2) return { slope: 0, intercept: data[0] || 0 };
  
  let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
  for (let i = 0; i < n; i++) {
    sumX += i;
    sumY += data[i];
    sumXY += i * data[i];
    sumX2 += i * i;
  }
  
  const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
  const intercept = (sumY - slope * sumX) / n;
  return { slope: isNaN(slope) ? 0 : slope, intercept: isNaN(intercept) ? 0 : intercept };
}

function calculateVariance(data: number[]): number {
  const n = data.length;
  if (n < 2) return 0;
  const mean = data.reduce((s, v) => s + v, 0) / n;
  return data.reduce((s, v) => s + (v - mean) ** 2, 0) / n;
}

/**
 * Generate confidence bands for the forecast
 */
export function getConfidenceBands(logs: DailyLog[], forecasts: Forecast[]): Array<{ date: string; upper: number; lower: number; predicted: number }> {
  const productions = logs.slice(-30).map(l => l.eggsProduced);
  const stdDev = Math.sqrt(calculateVariance(productions));
  
  return forecasts.map((f, i) => {
    const spread = stdDev * (1 + i * 0.15); // Wider bands for further predictions
    return {
      date: f.date.slice(5),
      predicted: f.predicted,
      upper: Math.round(f.predicted + spread),
      lower: Math.max(0, Math.round(f.predicted - spread)),
    };
  });
}
