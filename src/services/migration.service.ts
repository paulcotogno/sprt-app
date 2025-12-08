import Database from "@tauri-apps/plugin-sql"

const MIGRATION_CREATE_USER = `
    CREATE TABLE IF NOT EXISTS User (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        user_token TEXT,
        user_device_id TEXT NOT NULL,
        synced_at DATETIME,
        created_at DATETIME DEFAULT (STRFTIME('%Y-%m-%d %H:%M:%f', 'now', 'utc') || 'Z')
    );
`

const MIGRATION_CREATE_SESSION = `
    CREATE TABLE IF NOT EXISTS Session (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        start_time DATETIME NOT NULL DEFAULT (STRFTIME('%Y-%m-%d %H:%M:%f', 'now', 'utc') || 'Z'),
        end_time DATETIME,
        notes TEXT,
        updated_at DATETIME DEFAULT (STRFTIME('%Y-%m-%d %H:%M:%f', 'now', 'utc') || 'Z'),
        synced_at DATETIME,
        is_deleted BOOLEAN DEFAULT false,
        FOREIGN KEY (user_id) REFERENCES User(id) ON DELETE CASCADE
    );
`

const MIGRATION_CREATE_CYCLE = `
    CREATE TABLE IF NOT EXISTS Cycle (
        id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        cycle_number INTEGER NOT NULL,
        updated_at DATETIME DEFAULT (STRFTIME('%Y-%m-%d %H:%M:%f', 'now', 'utc') || 'Z'),
        synced_at DATETIME,
        is_deleted BOOLEAN DEFAULT false,
        FOREIGN KEY (session_id) REFERENCES Session(id) ON DELETE CASCADE
    );
`

const MIGRATION_CREATE_SPORT_TYPE = `
    CREATE TABLE IF NOT EXISTS SportType (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        updated_at DATETIME DEFAULT (STRFTIME('%Y-%m-%d %H:%M:%f', 'now', 'utc') || 'Z'),
        synced_at DATETIME,
        is_deleted BOOLEAN DEFAULT false
    );
`

const MIGRATION_CREATE_SPORT = `
    CREATE TABLE IF NOT EXISTS Sport (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        type_id TEXT NOT NULL,
        updated_at DATETIME DEFAULT (STRFTIME('%Y-%m-%d %H:%M:%f', 'now', 'utc') || 'Z'),
        synced_at DATETIME,
        is_deleted BOOLEAN DEFAULT false,
        FOREIGN KEY (type_id) REFERENCES SportType(id) ON DELETE CASCADE
    );
`

const MIGRATION_CREATE_SPORT_DEVICE = `
    CREATE TABLE IF NOT EXISTS SportUser (
        id TEST PRIMARY KEY,
        sport_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        order_index INTEGER NOT NULL,
        updated_at DATETIME DEFAULT (STRFTIME('%Y-%m-%d %H:%M:%f', 'now', 'utc') || 'Z'),
        synced_at DATETIME,
        is_deleted BOOLEAN DEFAULT false,
        FOREIGN KEY (sport_id) REFERENCES Sport(id) ON DELETE CASCADE
        FOREIGN KEY (user_id) REFERENCES User(id) ON DELETE CASCADE
    )
`

// V4: Création de la table Exercice
const MIGRATION_CREATE_EXERCISE = `
    CREATE TABLE IF NOT EXISTS Exercise (
        id TEXT PRIMARY KEY,
        cycle_id TEXT NOT NULL,
        sport_id TEXT NOT NULL,
        value INTEGER NOT NULL,
        order_in_cycle INTEGER NOT NULL,
        updated_at DATETIME DEFAULT (STRFTIME('%Y-%m-%d %H:%M:%f', 'now', 'utc') || 'Z'),
        synced_at DATETIME,
        is_deleted BOOLEAN DEFAULT false,
        FOREIGN KEY (cycle_id) REFERENCES Cycle(id) ON DELETE CASCADE,
        FOREIGN KEY (sport_id) REFERENCES Sport(id) ON DELETE CASCADE
    );
`

export const REMOVE_ALL = `
    DELETE FROM Exercise;
    DELETE FROM Sport;
    DELETE FROM SportType;
    DELETE FROM Cycle;
    DELETE FROM Session;
    DELETE FROM SportUser;
    DELETE FROM User;
`;

export const DROP_ALL = `
    DROP TABLE User;
    DROP TABLE SportType;
    DROP TABLE Sport;
    DROP TABLE Session;
    DROP TABLE Cycle;
    DROP TABLE SportUser;
    DROP TABLE Exercise;
`

export default async function migrations() {
    const db = Database.get("sqlite:mydb.db");

    if (!db) throw Error('no db');

    await db.execute(MIGRATION_CREATE_USER);
    await db.execute(MIGRATION_CREATE_SESSION);
    await db.execute(MIGRATION_CREATE_CYCLE);
    await db.execute(MIGRATION_CREATE_SPORT_TYPE);
    await db.execute(MIGRATION_CREATE_SPORT);
    await db.execute(MIGRATION_CREATE_SPORT_DEVICE);
    await db.execute(MIGRATION_CREATE_EXERCISE);

    //await db.execute(DROP_ALL)
    //await db.execute(REMOVE_ALL)

    return db;
}