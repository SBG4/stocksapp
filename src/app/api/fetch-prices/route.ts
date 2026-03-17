import { NextResponse } from 'next/server';

export async function GET() {
  const symbolsRaw = ['DUBAIRESI.AE', 'ADNOCDRILL.AE', 'RAKCEC.AE'];
  const results: Record<string, { price: number | null; source: string; error?: string }> = {};

  // Optional Twelve Data API Key from env
  const twelveDataKey = process.env.TWELVE_DATA_API_KEY;

  for (const sym of symbolsRaw) {
    let fetched = false;

    // Attempt 1: Twelve Data API
    if (twelveDataKey) {
      try {
        // Twelve Data symbol format typically omits .AE and uses exchange param, e.g., symbol=DUBAIRESI, exchange=DFM or ADX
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

    // Attempt 2: TradingView Scanner API (Free Fallback)
    if (!fetched) {
      // Setup TradingView fallback mapping
      let tvSymbol = sym.split('.')[0];
      let tvExchange = sym === 'ADNOCDRILL.AE' || sym === 'RAKCEC.AE' ? 'ADX' : 'DFM';
      let tvQuery = `${tvExchange}:${tvSymbol}`;

      try {
        const tvRes = await fetch('https://scanner.tradingview.com/global/scan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            symbols: { tickers: [tvQuery] },
            columns: ['close']
          })
        });
        
        const tvData = await tvRes.json();
        if (tvData && tvData.data && tvData.data.length > 0 && typeof tvData.data[0].d[0] === 'number') {
          results[sym] = { price: tvData.data[0].d[0], source: 'TradingView Scanner' };
        } else {
           results[sym] = { price: null, source: 'Failed', error: 'No price found in TradingView' };
        }
      } catch (e: any) {
        results[sym] = { price: null, source: 'Failed', error: e.message };
      }
    }
  }

  return NextResponse.json(results);
}
