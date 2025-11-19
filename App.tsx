import React, { useState } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import AnalysisReport from './components/AnalysisReport';
import { analyzeNetworkLogs } from './services/geminiService';
import { LogAnalysisData, AnalysisStatus } from './types';
import { Play, RefreshCw, AlertCircle, Terminal } from 'lucide-react';

const App: React.FC = () => {
  const [rawLog, setRawLog] = useState('');
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [analysisData, setAnalysisData] = useState<LogAnalysisData | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (!rawLog.trim()) return;

    setStatus(AnalysisStatus.ANALYZING);
    setError(null);

    try {
      const result = await analyzeNetworkLogs(rawLog);
      setAnalysisData(result);
      setStatus(AnalysisStatus.COMPLETED);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "เกิดข้อผิดพลาดที่ไม่ทราบสาเหตุ");
      setStatus(AnalysisStatus.ERROR);
    }
  };

  const handleReset = () => {
    setRawLog('');
    setAnalysisData(null);
    setStatus(AnalysisStatus.IDLE);
    setError(null);
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-grow max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        
        {/* Initial / Input State */}
        <div className={`transition-all duration-500 ${status === AnalysisStatus.COMPLETED ? 'mb-8' : 'flex-grow flex flex-col justify-center'}`}>
          
          <div className="bg-slate-800 rounded-xl border border-slate-700 p-1 shadow-lg">
            <div className="bg-slate-900 rounded-t-lg p-3 flex items-center gap-2 border-b border-slate-700">
              <Terminal className="w-4 h-4 text-slate-400" />
              <span className="text-xs font-mono text-slate-400">Input / Paste Logs here</span>
            </div>
            <textarea
              className="w-full h-48 bg-slate-900/50 text-slate-300 font-mono text-sm p-4 focus:outline-none resize-y min-h-[150px] rounded-b-lg"
              placeholder="วาง Log เครือข่ายที่นี่... (เช่น Router Syslog, Firewall logs, Switch logs)"
              value={rawLog}
              onChange={(e) => setRawLog(e.target.value)}
              disabled={status === AnalysisStatus.ANALYZING}
            />
          </div>

          <div className="mt-4 flex justify-end gap-3">
            {status === AnalysisStatus.COMPLETED && (
               <button
               onClick={handleReset}
               className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors text-sm font-medium"
             >
               <RefreshCw size={16} />
               เริ่มใหม่
             </button>
            )}
            <button
              onClick={handleAnalyze}
              disabled={!rawLog.trim() || status === AnalysisStatus.ANALYZING}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg text-white font-medium transition-all shadow-lg
                ${!rawLog.trim() || status === AnalysisStatus.ANALYZING 
                  ? 'bg-slate-600 cursor-not-allowed opacity-50' 
                  : 'bg-blue-600 hover:bg-blue-500 hover:shadow-blue-500/20 active:transform active:scale-95'}`}
            >
              {status === AnalysisStatus.ANALYZING ? (
                <>
                  <RefreshCw className="animate-spin" size={18} />
                  กำลังวิเคราะห์...
                </>
              ) : (
                <>
                  <Play size={18} />
                  วิเคราะห์ Log
                </>
              )}
            </button>
          </div>

          {/* Error Message */}
          {status === AnalysisStatus.ERROR && error && (
            <div className="mt-4 p-4 bg-red-900/20 border border-red-500/50 rounded-lg flex items-start gap-3 animate-fade-in">
              <AlertCircle className="text-red-500 shrink-0 mt-0.5" size={20} />
              <div>
                <h3 className="text-red-500 font-medium">การวิเคราะห์ล้มเหลว</h3>
                <p className="text-red-400 text-sm mt-1">{error}</p>
                <p className="text-slate-400 text-xs mt-2">เคล็ดลับ: ตรวจสอบ API Key ใน .env หรือลองส่ง Log ที่สั้นลง</p>
              </div>
            </div>
          )}
        </div>

        {/* Results */}
        {status === AnalysisStatus.COMPLETED && analysisData && (
          <div className="space-y-8 animate-slide-up">
            <Dashboard data={analysisData} />
            <AnalysisReport markdown={analysisData.markdownReport} />
          </div>
        )}

      </main>

      <footer className="bg-slate-900 border-t border-slate-800 py-6 mt-auto">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-500 text-sm">
          <p>&copy; {new Date().getFullYear()} NetLogAI. Powered by Gemini 2.5 Flash & Vercel.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;