import axios from 'axios'

export interface UploadResponse {
  id: string
  status: string
  message: string
}

export interface StatusResponse {
  id: string
  status: 'processing' | 'completed' | 'failed'
  progress: number
  total_chunks?: number
  processed_chunks?: number
  failed_chunks?: number
  error_message?: string
}

export interface Note {
  id: string
  title: string
  content: string
  page: number
}

export interface ChunkSummary {
  chunk_id: string
  summary: string
  page_range: number[]
  first_words: string
  verification: Record<string, any>
  processed_at: string
}

export interface ResultResponse {
  id: string
  status: 'processing' | 'completed' | 'failed'
  filename: string
  notes: Note[]
  chunk_summaries: ChunkSummary[]
  pages_processed: number
  chunks_processed: number
  result_file: string
  markdown_content?: string
  created_at: string
  updated_at: string
}

export interface RegenerateResponse {
  message: string
  task_id: string
}

// API client instance
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
  timeout: 30000,
})

// Request interceptor for logging
api.interceptors.request.use((config) => {
  console.log(`API Request: ${config.method?.toUpperCase()} ${config.url}`)
  return config
})

// Response interceptor for logging
api.interceptors.response.use(
  (response) => {
    console.log(`API Response: ${response.status} ${response.config.url}`)
    return response
  },
  (error) => {
    console.error(`API Error: ${error.response?.status} ${error.config?.url}`, error)
    return Promise.reject(error)
  }
)

// API functions
export const uploadFile = async (file: File): Promise<UploadResponse> => {
  const formData = new FormData()
  formData.append('file', file)
  
  const response = await api.post<UploadResponse>('/api/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  })
  
  return response.data
}

export const getStatus = async (taskId: string): Promise<StatusResponse> => {
  const response = await api.get<StatusResponse>(`/api/status/${taskId}`)
  return response.data
}

export const getResult = async (taskId: string): Promise<ResultResponse> => {
  const response = await api.get<ResultResponse>(`/api/result/${taskId}`)
  return response.data
}

export const regenerateNotes = async (taskId: string): Promise<RegenerateResponse> => {
  const response = await api.post<RegenerateResponse>(`/api/regenerate/${taskId}`)
  return response.data
}
