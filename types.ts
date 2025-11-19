export interface LogAnalysisData {
  summaryStats: {
    totalEvents: number;
    errorCount: number;
    warningCount: number;
    uniqueIPs: number;
  };
  timeSeries: Array<{
    time: string;
    events: number;
  }>;
  eventDistribution: Array<{
    name: string;
    value: number;
  }>;
  portStatus: Array<{
    interface: string;
    status: 'UP' | 'DOWN' | 'FLAPPING' | 'UNKNOWN';
    lastChange: string;
  }>;
  markdownReport: string;
}

export interface AppState {
  rawLog: string;
  isAnalyzing: boolean;
  analysisResult: LogAnalysisData | null;
  error: string | null;
}

export enum AnalysisStatus {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  COMPLETED = 'COMPLETED',
  ERROR = 'ERROR',
}