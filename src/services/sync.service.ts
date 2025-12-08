import { SessionServer, SportUserServer } from "../types/api";
import { CycleDb, ExerciseDb, SportDb, SportTypeDb } from "../types/sql";
import { fetchApiAuth } from "./api.service";
import { updateOrCreateBatch } from "./sql.service";
import { retrieveCyclesToSync, retrieveExercisesToSync, retrieveSessionsToSync, retrieveSportsUserToSync, updateTableSynced } from "./sync/syncUp.service";

interface SyncDownResponse {
  sportTypes: SportTypeDb[],
  sports: SportDb[],
  sessions: SessionServer[],
  cycles: CycleDb[],
  exercises: ExerciseDb[],
  sportsUser: SportUserServer[]
}

export const SyncApp = async (token: string) => {
  const synced_date = new Date()

  const sessions = await retrieveSessionsToSync()
  const cycles = await retrieveCyclesToSync()
  const exercises = await retrieveExercisesToSync()
  const sportsUser = await retrieveSportsUserToSync()

  const syncedData = await fetchApiAuth<SyncDownResponse>('/sync', token, {
    method: 'POST',
    body: JSON.stringify({
      sessions,
      cycles,
      exercises,
      sportsUser
    })
  })

  try {
    await updateOrCreateBatch('SportType', syncedData.sportTypes, synced_date.toISOString())
    await updateOrCreateBatch('Sport', syncedData.sports, synced_date.toISOString())
    await updateOrCreateBatch('Session', syncedData.sessions, synced_date.toISOString())
    await updateOrCreateBatch('Cycle', syncedData.cycles, synced_date.toISOString())
    await updateOrCreateBatch('Exercise', syncedData.exercises, synced_date.toISOString())
    await updateOrCreateBatch('SportUser', syncedData.sportsUser, synced_date.toISOString())
  } catch (err) {
    console.error('[ERROR THROW SYNC DOWN]', err)
    throw err
  }

  await fetchApiAuth<string>('/sync/done', token, {
    method: 'POST',
    body: JSON.stringify({
      synced_date
    })
  });

  await updateTableSynced('Session', synced_date, sessions.map((s) => s.id))
  await updateTableSynced('Cycle', synced_date, cycles.map((c) => c.id))
  await updateTableSynced('Exercise', synced_date, exercises.map((e) => e.id))
  await updateTableSynced('SportUser', synced_date, sportsUser.map((s) => s.id))
}