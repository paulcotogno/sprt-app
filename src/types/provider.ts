import { getSportsInterface } from "../services/sql.service";

export interface Settings {
  sports: getSportsInterface[]
}

export interface Exercise {
  id: string,
  name: string,
  value: number
}

export interface Cycle {
  id: string,
  cycle_number: number,
  exercises: Exercise[]
}

export interface Session {
  sessionId: string,
  cycles: Cycle[]
}

export interface User {
  id: string,
  name: string
}