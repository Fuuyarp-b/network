import React from 'react';
import { FileText } from 'lucide-react';

interface AnalysisReportProps {
  markdown: string;
}

const AnalysisReport: React.FC<AnalysisReportProps> = ({ markdown }) => {
  // A simple markdown parser for specific headings and lists
  // In a real app, use 'react-markdown', but here we render carefully
  const renderContent = () => {
    return markdown.split('\n').map((line, index) => {
      if (line.startsWith('# ')) return <h1 key={index} className="text-2xl font-bold text-white mt-6 mb-4">{line.replace('# ', '')}</h1>;
      if (line.startsWith('## ')) return <h2 key={index} className="text-xl font-bold text-blue-400 mt-5 mb-3 border-b border-slate-700 pb-2">{line.replace('## ', '')}</h2>;
      if (line.startsWith('### ')) return <h3 key={index} className="text-lg font-semibold text-sky-300 mt-4 mb-2">{line.replace('### ', '')}</h3>;
      if (line.startsWith('- ') || line.startsWith('* ')) return <li key={index} className="ml-4 text-slate-300 mb-1">{line.replace(/^[-*] /, '')}</li>;
      if (line.match(/^\d+\./)) return <div key={index} className="ml-4 text-slate-300 mb-1 font-medium">{line}</div>;
      if (line.trim() === '') return <br key={index} />;
      return <p key={index} className="text-slate-300 mb-2 leading-relaxed">{line}</p>;
    });
  };

  return (
    <div className="bg-slate-800 rounded-xl border border-slate-700 p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="bg-indigo-500/20 p-2 rounded-lg">
          <FileText className="text-indigo-400 h-6 w-6" />
        </div>
        <h2 className="text-xl font-bold text-white">รายงานผลการวิเคราะห์ (AI Report)</h2>
      </div>
      
      <div className="prose prose-invert max-w-none">
        {renderContent()}
      </div>
    </div>
  );
};

export default AnalysisReport;