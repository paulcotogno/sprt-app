import { SessionServer, SportUserServer } from "../../types/api";
import { CycleDb, ExerciseDb, SportDb, SportTypeDb } from "../../types/sql";
import { getDb } from "../sql.service";

export async function updateOrCreateSportTypes(batch: SportTypeDb[], synced_date: string) {
  const columns = ['id', 'name', 'updated_at', 'synced_at', 'is_deleted'];
  const placeholdersPerRow = `(${columns.map(() => '?').join(', ')})`;

  const placeholders = batch.map(() => placeholdersPerRow).join(', ');

  const values: (string | Date | boolean | number)[] = [];
  batch.forEach((st) => {
    values.push(
      st.id,
      st.name,
      st.updated_at,
      synced_date,
      st.is_deleted ? 1 : 0
    )
  })

  const sql = `
    INSERT INTO SportType (${columns.join(', ')})
    VALUES ${placeholders}
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      updated_at = excluded.updated_at,
      synced_at = excluded.synced_at,
      is_deleted = excluded.is_deleted
  `;

  const db = await getDb();

  await db.execute(sql, values);
}

export async function updateOrCreateSports(batch: SportDb[], synced_date: string) {
  const columns = ['id', 'name', 'type_id', 'updated_at', 'synced_at', 'is_deleted'];
  const placeholdersPerRow = `(${columns.map(() => '?').join(', ')})`;

  const placeholders = batch.map(() => placeholdersPerRow).join(', ');

  const values: (string | Date | boolean | number)[] = [];
  batch.forEach((st) => {
    values.push(
      st.id,
      st.name,
      st.type_id,
      st.updated_at,
      synced_date,
      st.is_deleted ? 1 : 0
    )
  })

  const sql = `
    INSERT INTO Sport (${columns.join(', ')})
    VALUES ${placeholders}
    ON CONFLICT(id) DO UPDATE SET
      name = excluded.name,
      type_id = excluded.type_id,
      updated_at = excluded.updated_at,
      synced_at = excluded.synced_at,
      is_deleted = excluded.is_deleted
  `;

  const db = await getDb();

  await db.execute(sql, values);
}

export async function updateOrCreateSportsUser(batch: SportUserServer[], synced_date: string) {
  const columns = ['id', 'sport_id', 'user_id', 'order_index', 'updated_at', 'synced_at', 'is_deleted'];
  const placeholdersPerRow = `(${columns.map(() => '?').join(', ')})`;

  const placeholders = batch.map(() => placeholdersPerRow).join(', ');

  const values: (string | number)[] = [];
  batch.forEach((su) => {
    values.push(
      su.id,
      su.sport_id,
      su.user_id,
      su.order_index,
      su.updated_at,
      synced_date,
      su.is_deleted ? 1 : 0
    )
  })

  const sql = `
    INSERT INTO SportUser (${columns.join(', ')})
    VALUES ${placeholders}
    ON CONFLICT(id) DO UPDATE SET
      sport_id = excluded.sport_id,
      user_id = excluded.user_id,
      order_index = excluded.order_index,
      updated_at = excluded.updated_at,
      synced_at = excluded.synced_at,
      is_deleted = excluded.is_deleted
  `;

  const db = await getDb();

  await db.execute(sql, values);
}

export async function updateOrCreateSessions(batch: SessionServer[], synced_date: string) {
  const columns = ['id', 'user_id', 'start_time', 'end_time', 'notes', 'updated_at', 'synced_at', 'is_deleted'];
  const placeholdersPerRow = `(${columns.map(() => '?').join(', ')})`;

  const placeholders = batch.map(() => placeholdersPerRow).join(', ');

  const values: (string | Date | boolean | null | number)[] = [];

  batch.forEach((st) => {
    values.push(
      st.id,
      st.user_id,
      st.start_time,
      st.end_time,
      st.notes,
      st.updated_at,
      synced_date,
      st.is_deleted ? 1 : 0
    )
  })

  const sql = `
    INSERT INTO Session (${columns.join(', ')})
    VALUES ${placeholders}
    ON CONFLICT(id) DO UPDATE SET
      user_id = excluded.user_id,
      start_time = excluded.start_time,
      end_time = excluded.end_time,
      notes = excluded.notes,
      updated_at = excluded.updated_at,
      synced_at = excluded.synced_at,
      is_deleted = excluded.is_deleted
  `;

  const db = await getDb();

  await db.execute(sql, values);
}

export async function updateOrCreateCycles(batch: CycleDb[], synced_date: string) {
  const columns = ['id', 'session_id', 'cycle_number', 'updated_at', 'synced_at', 'is_deleted'];
  const placeholdersPerRow = `(${columns.map(() => '?').join(', ')})`;

  const placeholders = batch.map(() => placeholdersPerRow).join(', ');

  const db = await getDb();

  const values: (string | Date | boolean | number)[] = [];
  batch.forEach((st) => {
    values.push(
      st.id,
      st.session_id,
      st.cycle_number,
      st.updated_at,
      synced_date,
      st.is_deleted ? 1 : 0
    )
  })



  const sql = `
    INSERT INTO Cycle (${columns.join(', ')})
    VALUES ${placeholders}
    ON CONFLICT(id) DO UPDATE SET
      session_id = excluded.session_id,
      cycle_number = excluded.cycle_number,
      updated_at = excluded.updated_at,
      synced_at = excluded.synced_at,
      is_deleted = excluded.is_deleted
  `;

  await db.execute(sql, values);
}

export async function updateOrCreateExercises(batch: ExerciseDb[], synced_date: string) {
  const columns = ['id', 'cycle_id', 'sport_id', 'value', 'order_in_cycle', 'updated_at', 'synced_at', 'is_deleted'];
  const placeholdersPerRow = `(${columns.map(() => '?').join(', ')})`;

  const placeholders = batch.map(() => placeholdersPerRow).join(', ');

  const values: (string | Date | boolean | number)[] = [];
  batch.forEach((st) => {
    values.push(
      st.id,
      st.cycle_id,
      st.sport_id,
      st.value,
      st.order_in_cycle,
      st.updated_at,
      synced_date,
      st.is_deleted ? 1 : 0
    )
  })

  const sql = `
    INSERT INTO Exercise (${columns.join(', ')})
    VALUES ${placeholders}
    ON CONFLICT(id) DO UPDATE SET
      cycle_id = excluded.cycle_id,
      sport_id = excluded.sport_id,
      value = excluded.value,
      order_in_cycle = excluded.order_in_cycle,
      updated_at = excluded.updated_at,
      synced_at = excluded.synced_at,
      is_deleted = excluded.is_deleted
  `;

  const db = await getDb();

  await db.execute(sql, values);
}