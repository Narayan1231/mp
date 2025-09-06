
export interface ValidationResponse {
  is_xray: boolean;
  reason: string;
}

export interface FractureAnalysisResponse {
  fracture_detected: boolean;
  fracture_location: string | null;
  suggested_treatment: string | null;
}

export enum AnalysisStep {
  Idle = 'idle',
  Validating = 'validating',
  Analyzing = 'analyzing',
  Complete = 'complete',
  Error = 'error',
}
