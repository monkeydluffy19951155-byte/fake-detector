import { AnalysisRecord } from '../types';

const STORAGE_KEY = 'fake_content_detector_analyses';

export const storage = {
  getAnalyses: (): AnalysisRecord[] => {
    const data = localStorage.getItem(STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  },

  addAnalysis: (record: AnalysisRecord) => {
    const analyses = storage.getAnalyses();
    const updated = [record, ...analyses];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  },

  deleteAnalysis: (id: string) => {
    const analyses = storage.getAnalyses();
    const updated = analyses.filter(a => a.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    return updated;
  },

  getStats: () => {
    const analyses = storage.getAnalyses();
    const total = analyses.length;
    const fakeCount = analyses.filter(a => a.result === 'fake').length;
    const realCount = analyses.filter(a => a.result === 'real').length;
    const uncertainCount = analyses.filter(a => a.result === 'uncertain').length;
    const avgConfidence = total > 0 ? analyses.reduce((acc, curr) => acc + curr.confidence, 0) / total : 0;

    return {
      total,
      fakeCount,
      realCount,
      uncertainCount,
      avgConfidence,
      typeBreakdown: {
        image: analyses.filter(a => a.type === 'image').length,
        video: analyses.filter(a => a.type === 'video').length,
        text: analyses.filter(a => a.type === 'text').length,
      }
    };
  }
};
