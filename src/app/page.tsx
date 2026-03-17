'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UploadCloud, RefreshCw, AlertCircle, ArrowRight, BrainCircuit } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ScrollArea } from '@/components/ui/scroll-area';

export default function Home() {
  const [prices, setPrices] = useState<any>(null);
  const [isFetching, setIsFetching] = useState(false);
  const [screenshotBase64, setScreenshotBase64] = useState<string | null>(null);
  const [manualInput, setManualInput] = useState('');
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [aiProvider, setAiProvider] = useState<string>('openai');

  const fetchPrices = async () => {
    setIsFetching(true);
    setError(null);
    try {
      const res = await fetch('/api/fetch-prices');
      if (!res.ok) throw new Error('Failed to fetch prices');
      const data = await res.json();
      setPrices(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsFetching(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setScreenshotBase64(event.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const runAnalysis = async () => {
    setIsAnalyzing(true);
    setError(null);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prices,
          screenshotBase64,
          manualInput,
          aiProvider
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed analysis');
      
      setAnalysisResult(data.result);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <main className="min-h-screen bg-neutral-950 text-neutral-50 selection:bg-indigo-500/30 font-sans pb-24">
      {/* Decorative background gradients */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-indigo-900/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-blue-900/20 blur-[120px]" />
      </div>

      <div className="relative max-w-5xl mx-auto px-6 pt-16 z-10">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <div className="inline-flex items-center justify-center p-3 rounded-full bg-indigo-500/10 text-indigo-400 mb-6 ring-1 ring-white/10">
             <BrainCircuit className="w-6 h-6" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4 bg-clip-text text-transparent bg-gradient-to-br from-white to-white/60">
            UAE Asset Allocator
          </h1>
          <p className="text-lg text-neutral-400 max-w-2xl mx-auto">
            Your monthly intelligent assistant for DUBAIRESI and ADNOCDRILL allocations. Ensure reliable pricing, strictly enforce bands, and automate your decisions.
          </p>
        </motion.div>

        {error && (
          <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mb-8">
            <Alert variant="destructive" className="bg-red-500/10 border-red-500/20 text-red-400">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Error</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          </motion.div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column: Data Gathering */}
          <div className="space-y-6">
            <Card className="bg-neutral-900/50 border-white/10 backdrop-blur-xl shadow-2xl">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-white">
                  Step 1: Automated Pricing
                </CardTitle>
                <CardDescription className="text-neutral-400">
                  Attempt to fetch latest known prices via Yahoo.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button 
                  onClick={fetchPrices} 
                  disabled={isFetching}
                  className="w-full bg-white text-black hover:bg-neutral-200 transition-all font-medium"
                >
                  {isFetching ? <RefreshCw className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
                  {isFetching ? 'Fetching data...' : 'Fetch Live Prices'}
                </Button>

                <AnimatePresence>
                  {prices && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }} 
                      animate={{ opacity: 1, height: 'auto' }} 
                      className="mt-6 space-y-3"
                    >
                      {Object.entries(prices).map(([sym, data]: any) => (
                        <div key={sym} className="flex items-center justify-between p-3 rounded-lg bg-black/40 border border-white/5">
                          <span className="font-mono text-sm text-neutral-300">{sym}</span>
                          <div className="text-right">
                            <span className="block font-semibold text-white">
                              {data.price ? `AED ${data.price.toFixed(3)}` : 'N/A'}
                            </span>
                            <span className="text-xs text-neutral-500">Source: {data.source}</span>
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </CardContent>
            </Card>

            <Card className="bg-neutral-900/50 border-white/10 backdrop-blur-xl shadow-xl">
              <CardHeader>
                <CardTitle className="text-white">Step 2: Fallback Inputs (Optional)</CardTitle>
                <CardDescription className="text-neutral-400">
                  If web pricing fails, provide a screenshot from ADX/DFM or enter details manually.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <Label htmlFor="picture" className="text-neutral-300 mb-2 block">Upload Broker Screenshot</Label>
                  <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/10 rounded-xl cursor-pointer bg-black/20 hover:bg-white/5 transition-colors group">
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                      <UploadCloud className="w-8 h-8 mb-3 text-neutral-400 group-hover:text-indigo-400 transition-colors" />
                      <p className="text-sm text-neutral-400"><span className="font-semibold text-white">Click to upload</span> or drag and drop</p>
                    </div>
                    <input id="picture" type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                  </label>
                  {screenshotBase64 && (
                    <div className="mt-3 relative h-20 w-fit rounded overflow-hidden ring-1 ring-white/20">
                      <img src={screenshotBase64} alt="Preview" className="h-full object-cover" />
                    </div>
                  )}
                </div>

                <div>
                  <Label htmlFor="manual" className="text-neutral-300">Manual Context / Current Holdings</Label>
                  <Input 
                    id="manual" 
                    placeholder="e.g. Holdings: 15000 RESI, 8000 ADNOC..." 
                    value={manualInput}
                    onChange={(e) => setManualInput(e.target.value)}
                    className="bg-black/40 border-white/10 text-white placeholder:text-neutral-600 focus-visible:ring-indigo-500 mt-2"
                  />
                </div>

                <div className="pt-2">
                  <Label className="text-neutral-300 mb-3 block">Select AI Engine</Label>
                  <div className="flex gap-4">
                    <label className={`flex-1 flex items-center justify-center p-3 rounded-xl cursor-pointer border transition-all ${aiProvider === 'openai' ? 'bg-indigo-500/20 border-indigo-500 text-white' : 'bg-black/20 border-white/5 text-neutral-400 hover:bg-white/5'}`}>
                      <input type="radio" name="aiProvider" value="openai" className="hidden" checked={aiProvider === 'openai'} onChange={(e) => setAiProvider(e.target.value)} />
                      <span className="font-semibold text-sm">GPT-4o</span>
                    </label>
                    <label className={`flex-1 flex items-center justify-center p-3 rounded-xl cursor-pointer border transition-all ${aiProvider === 'claude' ? 'bg-indigo-500/20 border-indigo-500 text-white' : 'bg-black/20 border-white/5 text-neutral-400 hover:bg-white/5'}`}>
                      <input type="radio" name="aiProvider" value="claude" className="hidden" checked={aiProvider === 'claude'} onChange={(e) => setAiProvider(e.target.value)} />
                      <span className="font-semibold text-sm">Claude 3.5 Sonnet</span>
                    </label>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Execution */}
          <div className="space-y-6">
            <Card className="bg-neutral-900/50 border-indigo-500/30 backdrop-blur-xl shadow-2xl relative overflow-hidden h-full flex flex-col">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-3xl rounded-full" />
              <CardHeader>
                <CardTitle className="text-white">Step 3: Execution</CardTitle>
                <CardDescription className="text-neutral-400">
                  Run the strict rule engine against available data.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col flex-grow">
                <Button 
                  onClick={runAnalysis}
                  disabled={isAnalyzing}
                  className="w-full h-14 text-base font-semibold bg-indigo-600 hover:bg-indigo-500 text-white shadow-lg shadow-indigo-500/20 transition-all border border-indigo-400/30 relative overflow-hidden group"
                >
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:animate-[shimmer_1.5s_infinite]" />
                  {isAnalyzing ? (
                    <span className="flex items-center"><RefreshCw className="mr-2 h-5 w-5 animate-spin" /> Processing Rules...</span>
                  ) : (
                    <span className="flex items-center">Generate Decision <ArrowRight className="ml-2 h-5 w-5" /></span>
                  )}
                </Button>

                <div className="mt-6 flex-grow ">
                  <Label className="text-neutral-400 mb-2 block font-medium">Output Log</Label>
                  <div className="h-[300px] sm:h-full min-h-[300px] w-full bg-black/60 rounded-xl border border-white/10 p-4 font-mono text-sm leading-relaxed overflow-hidden relative">
                    {isAnalyzing && (
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-[2px] z-10">
                        <div className="flex space-x-2">
                          <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                          <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                          <div className="w-2 h-2 bg-indigo-500 rounded-full animate-bounce"></div>
                        </div>
                      </div>
                    )}
                    <ScrollArea className="h-full">
                       {analysisResult ? (
                        <div className="whitespace-pre-wrap text-emerald-400/90 tracking-tight">
                          {analysisResult}
                        </div>
                      ) : (
                        <div className="h-full flex items-center justify-center text-neutral-600 italic">
                          Awaiting execution...
                        </div>
                      )}
                    </ScrollArea>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </main>
  );
}
