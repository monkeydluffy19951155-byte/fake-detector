export type ContentType = 'image' | 'video' | 'text';
export type DetectionResult = 'real' | 'fake' | 'uncertain';

export interface Indicator {
  name: string;
  status: 'suspicious' | 'normal' | 'warning';
  description: string;
}

export interface AnalysisRecord {
  id: string;
  type: ContentType;
  result: DetectionResult;
  confidence: number;
  summary: string;
  analysis_details: string;
  indicators: Indicator[];
  file_url?: string;
  content_text?: string;
  created_at: string;
  fact_check_suggestions?: string[];
}
