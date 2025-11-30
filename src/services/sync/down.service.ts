import { SessionServer } from "../../types/api";
import { CycleDb, ExerciseDb, SportDb, SportTypeDb } from "../../types/sql";
import { fetchApiAuth } from "../api.service";
import { updateOrCreateBatch } from "../sql.service";
import { retrieveCyclesToSync, retrieveExercisesToSync, retrieveSessionsToSync, updateTableSynced } from "../sql/syncUp.service";

interface SyncDownResponse {
  sportTypes: SportTypeDb[],
  sports: SportDb[],
  sessions: SessionServer[],
  cycles: CycleDb[],
  exercises: ExerciseDb[]
}

export const SyncApp = async (token: string) => {
  const synced_date = new Date();

  const sessions = await retrieveSessionsToSync();
  const cycles = await retrieveCyclesToSync();
  const exercises = await retrieveExercisesToSync();

  const syncedData = await fetchApiAuth<SyncDownResponse>('/sync', token, {
    method: 'POST',
    body: JSON.stringify({
      sessions,
      cycles,
      exercises
    })
  })

  try {
    await updateOrCreateBatch('SportType', syncedData.sportTypes, synced_date.toISOString());
    await updateOrCreateBatch('Sport', syncedData.sports, synced_date.toISOString());
    await updateOrCreateBatch('Session', syncedData.sessions, synced_date.toISOString());
    await updateOrCreateBatch('Cycle', syncedData.cycles, synced_date.toISOString());
    await updateOrCreateBatch('Exercise', syncedData.exercises, synced_date.toISOString());
  } catch (err) {
    console.error('[ERROR THROW SYNC DOWN]', err);
    throw err;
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
}