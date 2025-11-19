import React from 'react';
import { Activity, ShieldCheck } from 'lucide-react';

const Header: React.FC = () => {
  return (
    <header className="bg-slate-850 border-b border-slate-700 sticky top-0 z-50 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white leading-tight">NetLogAI</h1>
              <p className="text-xs text-slate-400 font-medium">Network Intelligence Assistant</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-slate-400">
            <ShieldCheck className="h-4 w-4 text-green-500" />
            <span>Secure Analysis environment</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;