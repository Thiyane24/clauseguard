export type Lang = 'en' | 'ms' | 'zh' | 'ta';

export interface ClauseExplanation {
  explanation: string;
  redFlags: string[];
  glossaryCheck: {
    passed: boolean;
    missing: string[];
  };
}
