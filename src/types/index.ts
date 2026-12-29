export type CandidateStatus = 'pending' | 'shortlisted' | 'rejected';
export interface Breakdown { skills: number; semantic: number; experience: number; education: number }
export interface Citation { skill: string; text: string }
export interface Candidate {
  id: string; analysisId: string; rank: number | null; name: string; email: string; fileName: string;
  skills: string[]; yearsExperience: number; education: string; summary: string; score: number;
  breakdown: Breakdown; matchedSkills: string[]; missingSkills: string[]; citations: Citation[];
  status: CandidateStatus; notes: string;
}
export interface Analysis {
  id: string; title: string; department: string; company: string; jdText: string;
  requiredSkills: string[]; preferredSkills: string[]; minExperience: number; education: string;
  status: 'draft' | 'ready' | 'completed' | 'failed'; createdAt: string;
  resumeCount: number; avgScore: number; shortlisted: number; candidates?: Candidate[];
}
export interface UploadResult { fileName: string; status: 'parsed' | 'error'; name?: string; error?: string }
export interface PlatformStats { totalAnalyses: number; resumesProcessed: number; avgMatchScore: number; shortlisted: number }
export interface Prefs { matchThreshold: number; blindScreening: boolean; emailNotifications: boolean }
