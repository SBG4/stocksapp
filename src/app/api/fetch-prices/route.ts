import { NextResponse } from 'next/server';

export async function GET() {
  const symbols = ['DUBAIRESI.AE', 'ADNOCDRILL.AE', 'RAKCEC.AE'];
  const results: Record<string, { price: number | null; source: string; error?: string }> = {};

  // Optional Twelve Data API Key from env
  const twelveDataKey = process.env.TWELVE_DATA_API_KEY;

  for (const sym of symbols) {
    let fetched = false;

    // Attempt 1: Twelve Data API
    if (twelveDataKey) {
      try {
        // Twelve Data symbol format typically omits .AE and uses exchange param, e.g., symbol=DUBAIRESI, exchange=DFM or ADX
        // For simplicity, let's try their direct symbol translation if known, or fallback to Yahoo
        let tdSymbol = sym.split('.')[0];
        let tdExchange = sym === 'ADNOCDRILL.AE' || sym === 'RAKCEC.AE' ? 'ADX' : 'DFM';
        
        const tdRes = await fetch(`https://api.twelvedata.com/price?symbol=${tdSymbol}&exchange=${tdExchange}&apikey=${twelveDataKey}`);
        const tdData = await tdRes.json();
        
        if (tdData.price) {
          results[sym] = { price: parseFloat(tdData.price), source: 'Twelve Data' };
          fetched = true;
        }
      } catch (e: any) {
        console.warn(`Twelve Data failed for ${sym}:`, e.message);
      }
    }

    // Attempt 2: Yahoo Finance API (No Auth)
    if (!fetched) {
      try {
        const yfRes = await fetch(`https://query1.finance.yahoo.com/v8/finance/chart/${sym}?interval=1d&range=1d`);
        const yfData = await yfRes.json();
        
        const resultItem = yfData.chart.result?.[0];
        if (resultItem && resultItem.meta && resultItem.meta.regularMarketPrice) {
          results[sym] = { price: resultItem.meta.regularMarketPrice, source: 'Yahoo Finance' };
        } else {
          results[sym] = { price: null, source: 'Failed', error: 'No price found in Yahoo' };
        }
      } catch (e: any) {
        results[sym] = { price: null, source: 'Failed', error: e.message };
      }
    }
  }

  return NextResponse.json(results);
}
