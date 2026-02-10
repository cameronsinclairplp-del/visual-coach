
export interface CoachFeedback {
  whatTheCameraSees: {
    works: string[];
    weakens: string[];
  };
  strongestSubjectOpportunity: {
    mainSubject: string;
    toAvoid: string;
  };
  compositionFixes: {
    whereToStand: string;
    cameraHeight: string;
    cropReframe: string;
    placementAdvice: string;
    diagram?: string;
  };
  lensRecommendation: {
    lens: string;
    reason: string;
  };
  nextShotChallenge: string;
  canonProTip: string; // New field for specific hardware advice
}

export interface AnalysisState {
  isAnalyzing: boolean;
  feedback: CoachFeedback | null;
  error: string | null;
}
