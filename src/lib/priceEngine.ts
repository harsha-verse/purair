import { DailyLog } from '@/store/farmStore';

export interface PriceCandle {
  date: string;
  open: number;
  close: number;
  high: number;
  low: number;
  trend: number; // % change
  volume: number; // eggs sold
  isBullish: boolean;
}

export interface PricePrediction {
  tomorrowPrice: number;
  confidence: number;
  upper: number;
  lower: number;
  sellUrgency: number; // 0-100
  bestSellWindow: string;
}

export function generateCandlestickData(logs: DailyLog[], days: number = 14): PriceCandle[] {
  const slice = logs.slice(-days);
  
  return slice.map((l, i) => {
    const prev = i > 0 ? slice[i - 1] : l;
    const open = prev.eggPrice;
    const close = l.eggPrice;
    // Simulate high/low within the day using wholesale spread
    const spread = Math.abs(l.eggPrice - l.wholesalePrice) * 0.3;
    const high = Math.max(open, close) + spread * Math.random();
    const low = Math.min(open, close) - spread * Math.random();
    
    return {
      date: l.date.slice(5),
      open: +open.toFixed(2),
      close: +close.toFixed(2),
      high: +high.toFixed(2),
      low: +low.toFixed(2),
      trend: prev.eggPrice > 0 ? +((close / prev.eggPrice - 1) * 100).toFixed(2) : 0,
      volume: l.eggsSold,
      isBullish: close >= open,
    };
  });
}

export function predictPrice(logs: DailyLog[]): PricePrediction {
  const prices = logs.slice(-14).map(l => l.eggPrice);
  if (prices.length < 3) {
    return { tomorrowPrice: prices[prices.length - 1] || 5, confidence: 50, upper: 7, lower: 4, sellUrgency: 50, bestSellWindow: 'Now' };
  }
  
  // Simple EMA-based prediction
  const ema5 = exponentialMovingAverage(prices, 5);
  const ema10 = exponentialMovingAverage(prices, 10);
  
  const lastEma5 = ema5[ema5.length - 1];
  const lastEma10 = ema10[ema10.length - 1];
  const momentum = lastEma5 - lastEma10;
  
  const tomorrowPrice = +(prices[prices.length - 1] + momentum * 0.5).toFixed(2);
  
  // Variance for confidence
  const mean = prices.reduce((s, p) => s + p, 0) / prices.length;
  const variance = prices.reduce((s, p) => s + (p - mean) ** 2, 0) / prices.length;
  const stdDev = Math.sqrt(variance);
  const cv = stdDev / mean;
  const confidence = Math.max(55, Math.round(90 - cv * 200));
  
  // Sell urgency
  const priceVsAvg = (prices[prices.length - 1] / mean - 1) * 100;
  const sellUrgency = Math.min(100, Math.max(0, Math.round(50 + priceVsAvg * 5 + (momentum > 0 ? -10 : 15))));
  
  const bestSellWindow = sellUrgency > 70 ? 'Sell now' :
    momentum > 0 ? 'Hold — price rising' :
    'Consider selling within 24h';
  
  return {
    tomorrowPrice,
    confidence,
    upper: +(tomorrowPrice + stdDev).toFixed(2),
    lower: +(Math.max(0, tomorrowPrice - stdDev)).toFixed(2),
    sellUrgency,
    bestSellWindow,
  };
}

function exponentialMovingAverage(data: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const result = [data[0]];
  for (let i = 1; i < data.length; i++) {
    result.push(data[i] * k + result[i - 1] * (1 - k));
  }
  return result;
}

export function identifySellZones(candles: PriceCandle[]): Array<{ startIdx: number; endIdx: number }> {
  const zones: Array<{ startIdx: number; endIdx: number }> = [];
  const prices = candles.map(c => c.close);
  const mean = prices.reduce((s, p) => s + p, 0) / prices.length;
  
  let zoneStart = -1;
  for (let i = 0; i < candles.length; i++) {
    if (candles[i].close > mean * 1.03) {
      if (zoneStart === -1) zoneStart = i;
    } else {
      if (zoneStart !== -1) {
        zones.push({ startIdx: zoneStart, endIdx: i - 1 });
        zoneStart = -1;
      }
    }
  }
  if (zoneStart !== -1) zones.push({ startIdx: zoneStart, endIdx: candles.length - 1 });
  
  return zones;
}
