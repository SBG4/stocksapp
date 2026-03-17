import yahooFinance from 'yahoo-finance2';

async function testFetch() {
    const symbols = ['DUBAIRESI.AE', 'ADNOCDRILL.AE', 'RAKCEC.AE'];
    for (const sym of symbols) {
        try {
            const quote = await yahooFinance.quote(sym);
            console.log(`Success ${sym}:`, quote.regularMarketPrice);
        } catch (e) {
            console.error(`Failed ${sym}:`, e.message);
        }
    }
}

testFetch();
