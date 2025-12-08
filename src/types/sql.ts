export interface UserDb {
  id: string,
  name: string,
  user_token: string,
  user_device_id: string,
  synced_at: string,
  created_at: string
}

export interface SessionDb {
  id: string,
  notes: string | null,
  start_time: string,
  user_id: string,
  end_time: string | null,
  updated_at: string,
  synced_at: string,
  is_deleted: number
}

export interface CycleDb {
  id: string,
  cycle_number: number,
  session_id: string,
  synced_at: string,
  updated_at: string,
  is_deleted: number
}

export interface ExerciseDb {
  id: string,
  cycle_id: string,
  order_in_cycle: number,
  sport_id: string,
  value: number,
  updated_at: string,
  synced_at: string,
  is_deleted: number
}

export interface SportDb {
  id: string,
  name: string,
  type_id: string,
  synced_at: string,
  updated_at: string,
  is_deleted: number
}

export interface SportUserDb {
  id: string,
  sport_id: string,
  user_id: string,
  order_index: number,
  updated_at: string,
  synced_at: string,
  is_deleted: number
}

export interface SportTypeDb {
  id: string,
  name: string,
  synced_at: string,
  updated_at: string,
  is_deleted: number
}