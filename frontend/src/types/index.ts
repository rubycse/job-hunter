export type WorkMode = 'REMOTE' | 'HYBRID' | 'ONSITE';
export type JobType = 'FULL_TIME' | 'PART_TIME' | 'CONTRACT' | 'INTERNSHIP';
export type DocumentType = 'CV' | 'COVER_LETTER' | 'JOB_POSTING' | 'OFFER_LETTER' | 'OTHER';
export type NoteType = 'GENERAL' | 'RESEARCH' | 'EMAIL' | 'INTERVIEW_PREP' | 'INTERVIEW_FEEDBACK' | 'FOLLOW_UP';

export interface Stage {
  id: string;
  name: string;
  displayOrder: number;
  description: string | null;
}

export interface PipelineTemplate {
  id: string;
  name: string;
  isDefault: boolean;
  createdAt: string;
  stages: Stage[];
}

export interface JobApplication {
  id: string;
  companyName: string;
  jobTitle: string;
  jobUrl: string | null;
  jobDescription: string | null;
  location: string | null;
  workMode: WorkMode | null;
  jobType: JobType | null;
  source: string | null;
  salaryMin: number | null;
  salaryMax: number | null;
  salaryCurrency: string | null;
  currentStage: Stage;
  excitementRating: number | null;
  nextFollowUpDate: string | null;
  applicationDeadline: string | null;
  dateApplied: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateJobApplicationRequest {
  companyName: string;
  jobTitle: string;
  jobUrl?: string;
  jobDescription?: string;
  location?: string;
  workMode?: WorkMode;
  jobType?: JobType;
  source?: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  stageId?: string;
  excitementRating?: number;
  nextFollowUpDate?: string;
  applicationDeadline?: string;
  dateApplied?: string;
}

export interface UpdateJobApplicationRequest {
  companyName?: string;
  jobTitle?: string;
  jobUrl?: string;
  jobDescription?: string;
  location?: string;
  workMode?: WorkMode;
  jobType?: JobType;
  source?: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryCurrency?: string;
  excitementRating?: number;
  nextFollowUpDate?: string;
  applicationDeadline?: string;
  dateApplied?: string;
}

export interface Note {
  id: string;
  jobApplicationId: string;
  stage: Stage | null;
  type: NoteType;
  title: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateNoteRequest {
  stageId?: string;
  type?: NoteType;
  title?: string;
  content: string;
}

export interface DocumentInfo {
  id: string;
  jobApplicationId: string;
  fileName: string;
  fileType: DocumentType;
  contentType: string;
  uploadedAt: string;
}
