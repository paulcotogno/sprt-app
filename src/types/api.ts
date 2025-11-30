export interface ErrorServer {
  statusCode: number,
  code: string,
  error: string,
  message: string
}

export interface SessionServer {
  id: string,
  user_id: string,
  start_time: Date,
  end_time: Date | null,
  notes: string | null,
  updated_at: Date,
  is_deleted: boolean
}