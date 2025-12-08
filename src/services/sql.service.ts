import Database from "@tauri-apps/plugin-sql";
import { v4 as uuidv4 } from 'uuid';
import { SessionServer, SportUserServer } from "../types/api";
import { CycleDb, ExerciseDb, SportDb, SportTypeDb, SportUserDb, UserDb } from "../types/sql";
import { fetchApi } from "./api.service";
import { updateOrCreateCycles, updateOrCreateExercises, updateOrCreateSessions, updateOrCreateSports, updateOrCreateSportsUser, updateOrCreateSportTypes } from "./sync/syncDown.service";

// Constante pour l'URL de la base de données
const DB_URL: string = "sqlite:mydb.db";
let db: Database | null = null;

// Définitions des types pour les données manipulées
export interface UserInfo {
  id: string;
  name: string;
}

export interface SessionSummary {
  session_id: number;
  start_time: string;
  cycle_count: number;
}

export interface ExerciseDetail {
  cycle_number: number;
  name: string;
  repetitions: number | null;
  duration_seconds: number | null;
}

export async function getDb(): Promise<Database> {
  if (!db) {
    try {
      db = await Database.load(DB_URL);
    } catch (error) {
      console.error("Failed to load database:", error);
      throw new Error("Impossible de se connecter à la base de données.");
    }
  }
  return db;
}

// ---------------------------
// FONCTIONS UTILISATEUR
// ---------------------------

interface AuthRegister extends UserDb { };

export const retrieveUser = async () => {
  const db = await getDb();

  const user: UserDb[] = await db.select(
    "SELECT * FROM User",
  )

  if (!user || user.length === 0) {
    console.error(`le bordel trop de user ou pas de user : ${user}`);
    return undefined;
  }

  return user[0];
}

export const AuthUserService = async ({ name, password, type }: { name: string, password: string, type: 'login' | 'register' }) => {
  const db = await getDb();

  const body = {
    name,
    password
  }

  let res = await fetchApi<AuthRegister>(`/auth/${type}`, {
    method: "POST",
    body: JSON.stringify(body),
  });

  const result = await db.execute(
    "INSERT INTO User (id, name, user_token, user_device_id, synced_at, created_at) VALUES ($1, $2, $3, $4, $5, $6)",
    [res.id, res.name, res.user_token, res.user_device_id, res.synced_at, res.created_at]
  );

  return result;
}

// ---------------------------
// FONCTIONS SYNC
// ---------------------------

type Table = 'Sport' | 'SportType' | 'Session' | 'Cycle' | 'Exercise' | 'SportUser';
type Batch = SportDb[] | SportTypeDb[] | SessionServer[] | CycleDb[] | ExerciseDb[] | SportUserServer[];

export async function updateOrCreateBatch(table: Table, batch: Batch, synced_date: string) {
  if (batch.length === 0) {
    return 0;
  }

  console.log(`update table : ${table} from server : ${JSON.stringify(batch)}`);

  switch (table) {
    case 'SportType':
      await updateOrCreateSportTypes(batch as SportTypeDb[], synced_date);
      return 1;
    case 'Sport':
      await updateOrCreateSports(batch as SportDb[], synced_date);
      return 1;
    case 'Session':
      await updateOrCreateSessions(batch as SessionServer[], synced_date);
      return 1;
    case 'Cycle':
      await updateOrCreateCycles(batch as CycleDb[], synced_date);
      return 1;
    case 'Exercise':
      await updateOrCreateExercises(batch as ExerciseDb[], synced_date);
      return 1;
    case 'SportUser':
      await updateOrCreateSportsUser(batch as SportUserServer[], synced_date);
      return 1;
    default:
      console.log('default');
      return 0;
  }
}

// ---------------------------
// FONCTIONS SESSIONS
// ---------------------------

export async function createSession(userId: string): Promise<string> {
  const db = await getDb();

  const uuid = uuidv4();

  await db.execute(
    "INSERT INTO Session (id, user_id, updated_at, start_time, synced_at) VALUES ($1, $2, $3, $4, $5)",
    [uuid, userId, new Date(), new Date(), new Date(2000, 1, 1)]
  );

  return uuid;
}

// ---------------------------
// FONCTIONS CYCLES & EXERCICES
// ---------------------------

export async function saveCycle(sessionId: string, cycleNumber: number): Promise<string> {
  const db = await getDb();

  const uuid = uuidv4();

  await db.execute(
    "INSERT INTO Cycle (id, session_id, cycle_number, updated_at, synced_at) VALUES ($1, $2, $3, $4, $5)",
    [uuid, sessionId, cycleNumber, new Date(), new Date(2000, 1, 1)]
  );

  return uuid;
}

export interface AddExerciseProps {
  cycleId: string,
  sportId: string,
  value: number,
}

export async function saveExercise({ cycleId, value, sportId }: AddExerciseProps): Promise<string> {
  const db = await getDb();
  const uuid = uuidv4();

  console.log('save exercise');

  await db.execute(
    "INSERT INTO Exercise (id, cycle_id, sport_id, value, order_in_cycle, updated_at, synced_at) VALUES ($1, $2, $3, $4, $5, $6, $7)",
    [uuid, cycleId, sportId, value, 0, new Date(), new Date(2000, 1, 1)]
  );

  console.log('save exercise after');

  return uuid;
}

// ---------------------------
// FONCTIONS DE LECTURE
// ---------------------------

export async function getAllSessions(userId: number): Promise<SessionSummary[]> {
  const db = await getDb();
  const query = `
        SELECT
            s.id AS session_id,
            s.start_time,
            COUNT(c.id) AS cycle_count
        FROM Session s
        LEFT JOIN Cycle c ON s.id = c.session_id
        WHERE s.user_id = $1
        GROUP BY s.id
        ORDER BY s.start_time DESC
    `;
  return db.select<SessionSummary[]>(query, [userId]);
}

/**
 * Récupère le détail des exercices pour une session.
 * @param {number} sessionId - L'ID de la session.
 * @returns {Promise<ExerciseDetail[]>} Liste détaillée des exercices.
 */
export async function getSessionDetails(sessionId: number): Promise<ExerciseDetail[]> {
  const db = await getDb();
  const query = `
        SELECT
            c.cycle_number,
            e.value
        FROM Cycle c
        JOIN Exercise e ON c.id = e.cycle_id
        WHERE c.session_id = $1
        ORDER BY c.cycle_number ASC, e.order_in_cycle ASC
    `;
  return db.select<ExerciseDetail[]>(query, [sessionId]);
}

export interface DetailsMonth {
  session_date: string,
  total_sessions: number,
  total_cycles: number,
  total_exercises: number,
  total_value_sum: number
}

export async function getDetailsOfDaysByMonth(month: number, year: number) {
  const db = await getDb();

  const dateStart = new Date(year, month, 1)
  const dateEnd = new Date(year, month + 1, 1)

  const res = await db.select<DetailsMonth[]>(`
    SELECT
    STRFTIME('%Y-%m-%d', S.start_time) AS session_date,
    COUNT(DISTINCT S.id) AS total_sessions,
    COUNT(DISTINCT C.id) AS total_cycles,
    COUNT(DISTINCT E.id) AS total_exercises,
    SUM(E.value) AS total_value_sum
    FROM
    "Session" S
    JOIN
    "Cycle" C ON S.id = C.session_id
    JOIN
    "Exercise" E ON C.id = E.cycle_id
    WHERE
    S.start_time BETWEEN '${dateStart.toISOString()}' AND '${dateEnd.toISOString()}'
    GROUP BY
    session_date
    `);

  return res;
}

export interface DetailsBySportByDay {
  id: string,
  exercises_count: number,
  total_sport_value: number
}

export async function getDetailBySportByDay(date: Date) {
  const db = await getDb();

  const day = date.getDate();
  const month = date.getMonth();
  const year = date.getFullYear();

  const startDate = new Date(year, month, day, 0)
  const endDate = new Date(year, month, day, 24)

  const sql = `
  SELECT
    Sp.id,
    COUNT(E.id) AS exercises_count,
    SUM(E.value) AS total_sport_value,
    S.start_time
FROM
    Session S
JOIN
    Cycle C ON S.id = C.session_id
JOIN
    Exercise E ON C.id = E.cycle_id
JOIN
    Sport Sp ON E.sport_id = Sp.id
WHERE S.start_time BETWEEN '${startDate.toISOString()}' AND '${endDate.toISOString()}'
GROUP BY
    Sp.id;
  `;
  const res = await db.select<DetailsBySportByDay[]>(sql);

  return res;
}

export interface DetailsHistory {
  id: string,
  exercises_count: number,
  total_sport_value: number,
  max_sport_value: number
}

export async function getDetailHistoryBySport() {
  const db = await getDb();
  const sql = `
  SELECT
    Sp.id,
    COUNT(E.id) AS exercises_count,
    SUM(E.value) AS total_sport_value,
    MAX(E.value) AS max_sport_value
FROM
    Session S
JOIN
    Cycle C ON S.id = C.session_id
JOIN
    Exercise E ON C.id = E.cycle_id
JOIN
    Sport Sp ON E.sport_id = Sp.id
WHERE
    S.start_time >= STRFTIME('%Y-%m-%d %H:%M:%S', 'now', '-30 days')
GROUP BY
    Sp.id
  `;
  return db.select<DetailsHistory[]>(sql);
}

export interface getSportsInterface {
  name: string,
  id: string,
  type: 'REP' | 'TIME'
}

export async function retrieveSports() {
  const db = await getDb();
  const sql = `
    SELECT Sp.name, Sp.id, St.name as type
    FROM Sport Sp
    JOIN SportType St ON Sp.type_id = St.id
  `
  return db.select<getSportsInterface[]>(sql);
}

export async function retrieveSportsUser(user_id: string) {
  const db = await getDb();
  const sql = `
    SELECT Sp.name, Sp.id, St.name as type
    FROM SportUser Su
    JOIN Sport Sp ON Su.sport_id = Sp.id
    JOIN SportType St ON Sp.type_id = St.id
    WHERE Su.user_id = '${user_id}' AND Su.is_deleted = false
  `
  return db.select<getSportsInterface[]>(sql);
}

export async function getSportsUser(user_id: string) {
  const db = await getDb();
  const sql = `
    SELECT id, user_id, sport_id, order_index, updated_at, synced_at, is_deleted
    FROM SportUser
    WHERE user_id = '${user_id}'
  `
  return db.select<SportUserDb[]>(sql);
}