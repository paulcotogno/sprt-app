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

export interface SportUserServer {
  id: string,
  user_id: string,
  sport_id: string,
  order_index: number,
  updated_at: string,
  is_deleted: boolean
}