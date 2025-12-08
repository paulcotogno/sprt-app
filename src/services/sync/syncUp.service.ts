import { CycleDb, ExerciseDb, SessionDb, SportUserDb } from "../../types/sql";
import { getDb } from "../sql.service";


export async function retrieveSessionsToSync() {
  const db = await getDb();

  const sessions: SessionDb[] = await db.select(
    `SELECT id, user_id, start_time, end_time, notes, updated_at, synced_at, is_deleted FROM Session
    WHERE updated_at > synced_at`
  )

  const sessionsTyped = sessions.map((session) => ({
    ...session,
    end_time: session.end_time === null ? undefined : session.end_time,
    notes: session.notes === null ? undefined : session.notes,
    synced_at: undefined,
    is_deleted: session.is_deleted === 1 ? true : false
  }))

  return sessionsTyped;
}

export async function retrieveCyclesToSync() {
  const db = await getDb();

  const cycles: CycleDb[] = await db.select(
    `SELECT id, session_id, cycle_number, updated_at, synced_at, is_deleted FROM Cycle
    WHERE updated_at > synced_at`
  )

  const cyclesTyped = cycles.map((cycle) => ({
    ...cycle,
    synced_at: undefined,
    is_deleted: cycle.is_deleted === 1 ? true : false
  }))

  return cyclesTyped;
}

export async function retrieveExercisesToSync() {
  const db = await getDb();

  const exercises: ExerciseDb[] = await db.select(
    `SELECT id, cycle_id, sport_id, value, order_in_cycle, updated_at, synced_at, is_deleted FROM Exercise
    WHERE updated_at > synced_at`
  )

  const exercisesTyped = exercises.map((exercise) => ({
    ...exercise,
    synced_at: undefined,
    is_deleted: exercise.is_deleted === 1 ? true : false
  }))

  return exercisesTyped;
}

export async function retrieveSportsUserToSync() {
  const db = await getDb();

  const exercises: SportUserDb[] = await db.select(`
    SELECT id, user_id, sport_id, order_index, updated_at, synced_at, is_deleted
    FROM SportUser
    WHERE updated_at > synced_at
  `)

  const exercisesTyped = exercises.map((exercise) => ({
    ...exercise,
    synced_at: undefined,
    user_id: undefined,
    is_deleted: exercise.is_deleted === 1 ? true : false
  }))

  return exercisesTyped;
}

export async function updateTableSynced(table: 'Session' | 'Cycle' | 'Exercise' | 'SportUser', synced_date: Date, batchIds: string[]) {
  const db = await getDb();

  await db.execute(`
    UPDATE ${table}
    SET synced_at = '${synced_date.toISOString()}'
    WHERE id IN ( ${batchIds.map((id) => `'${id}'`).join(', ')} )
    `)
}