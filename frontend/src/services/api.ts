import axios from 'axios';
import type {
  PipelineTemplate,
  Stage,
  JobApplication,
  CreateJobApplicationRequest,
  UpdateJobApplicationRequest,
  Note,
  CreateNoteRequest,
  DocumentInfo,
  DocumentType,
} from '../types';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
});

// Pipeline Templates
export const pipelineApi = {
  getAll: () => api.get<PipelineTemplate[]>('/pipelines').then(r => r.data),
  get: (id: string) => api.get<PipelineTemplate>(`/pipelines/${id}`).then(r => r.data),
  create: (data: { name: string; isDefault?: boolean }) =>
    api.post<PipelineTemplate>('/pipelines', data).then(r => r.data),
  update: (id: string, data: { name: string; isDefault?: boolean }) =>
    api.put<PipelineTemplate>(`/pipelines/${id}`, data).then(r => r.data),
  delete: (id: string) => api.delete(`/pipelines/${id}`),
  getStages: (id: string) => api.get<Stage[]>(`/pipelines/${id}/stages`).then(r => r.data),
  addStage: (id: string, data: { name: string; displayOrder: number; description?: string }) =>
    api.post<Stage>(`/pipelines/${id}/stages`, data).then(r => r.data),
  updateStage: (stageId: string, data: { name: string; displayOrder: number; description?: string }) =>
    api.put<Stage>(`/pipelines/stages/${stageId}`, data).then(r => r.data),
  deleteStage: (stageId: string) => api.delete(`/pipelines/stages/${stageId}`),
};

// Job Applications
export const applicationApi = {
  getAll: (params?: { search?: string; stageId?: string }) =>
    api.get<JobApplication[]>('/applications', { params }).then(r => r.data),
  get: (id: string) => api.get<JobApplication>(`/applications/${id}`).then(r => r.data),
  create: (data: CreateJobApplicationRequest) =>
    api.post<JobApplication>('/applications', data).then(r => r.data),
  update: (id: string, data: UpdateJobApplicationRequest) =>
    api.put<JobApplication>(`/applications/${id}`, data).then(r => r.data),
  delete: (id: string) => api.delete(`/applications/${id}`),
  changeStage: (id: string, stageId: string) =>
    api.patch<JobApplication>(`/applications/${id}/stage`, { stageId }).then(r => r.data),
};

// Notes
export const noteApi = {
  getForApplication: (appId: string) =>
    api.get<Note[]>(`/applications/${appId}/notes`).then(r => r.data),
  create: (appId: string, data: CreateNoteRequest) =>
    api.post<Note>(`/applications/${appId}/notes`, data).then(r => r.data),
  update: (noteId: string, data: CreateNoteRequest) =>
    api.put<Note>(`/notes/${noteId}`, data).then(r => r.data),
  delete: (noteId: string) => api.delete(`/notes/${noteId}`),
};

// Documents
export const documentApi = {
  getForApplication: (appId: string) =>
    api.get<DocumentInfo[]>(`/applications/${appId}/documents`).then(r => r.data),
  upload: (appId: string, file: File, fileType: DocumentType) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('fileType', fileType);
    return api.post<DocumentInfo>(`/applications/${appId}/documents`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data);
  },
  download: (docId: string) =>
    api.get(`/documents/${docId}/download`, { responseType: 'blob' }).then(r => r.data),
  delete: (docId: string) => api.delete(`/documents/${docId}`),
};
