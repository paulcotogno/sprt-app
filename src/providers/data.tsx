import Database from "@tauri-apps/plugin-sql";
import React, { createContext, useContext, useEffect, useState } from "react";
import migrations, { REMOVE_ALL } from "../services/migration.service";
import { AuthUserService, createSession, getDb, retrieveSports, getSportsInterface, getSportsUser, retrieveSportsUser, retrieveUser } from "../services/sql.service";
import { updateOrCreateSportsUser } from "../services/sql/syncDown.service";
import { SyncApp } from "../services/sync/down.service";
import { Session, Settings, SportUpdate } from "../types/provider";
import { UserDb } from "../types/sql";
import { fakePromise, fakePromiseVoid } from "../utils";
import { updateSportUser } from "../services/sql/sportsUser.service";

interface AuthParams {
  type: 'login' | 'register',
  name: string,
  password: string
}

interface DataContextInterface {
  auth: {
    isConnected: boolean,
    user: UserDb | undefined
  },
  settings: Settings,
  session: Session | false,
  startNewSession: () => Promise<string | undefined>,
  setActualCycleId: React.Dispatch<React.SetStateAction<number>>,
  authServices: {
    authUser: (value: AuthParams) => Promise<void>,
    disconnect: () => void
  }
  actualCycleId: number,
}

const DataContext = createContext<DataContextInterface>({
  auth: {
    isConnected: false,
    user: undefined
  },
  settings: {
    sports: [],
    all_sports: [],
    updateSport: () => { }
  },
  authServices: {
    authUser: fakePromiseVoid,
    disconnect: () => { }
  },
  session: false,
  startNewSession: fakePromise,
  setActualCycleId: () => { },
  actualCycleId: 0
})

export default function DataProvider({ children }: { children: React.ReactNode }) {
  const [isConnected, setIsConnected] = useState(false);

  const [user, setUser] = useState<UserDb>();

  const [session, setSession] = useState<Session | false>(false);

  const [actualCycleId, setActualCycleId] = useState<number>(0);

  const [db, setDb] = useState<Database>();

  const [all_sports, setAllSports] = useState<getSportsInterface[]>([]);
  const [sports, setSports] = useState<getSportsInterface[]>([]);

  const initialize = async () => {
    const db = await migrations();

    setDb(db);
    setIsConnected(true);

    const user = await retrieveUser();

    if (!user) return;

    setUser(user)

    const all_sports = await retrieveSports();
    setAllSports(all_sports)

    await SyncApp(user.user_token);

    const allSportsSynced = await retrieveSports();
    setAllSports(allSportsSynced)

    const sports = await retrieveSportsUser(user.id);
    setSports(sports)
  }

  useEffect(() => {
    initialize();
  }, [])

  const startNewSession = async () => {
    if (!db || !user?.id) return;

    const newSession = await createSession(user.id);

    if (!newSession) return;

    setSession({
      sessionId: newSession,
      cycles: []
    })

    return 'ok';
  }

  const updateSport = async ({ sportsUser }: SportUpdate) => {
    if (!user) return;
    
    await updateSportUser(sportsUser, user.id)

    const sportUser = await retrieveSportsUser(user.id);

    setSports(sportUser)
  }

  const authUser = async ({ type, name, password }: AuthParams) => {
    await AuthUserService({ name, password, type });

    const user = await retrieveUser();

    if (!user) {
      console.error(`still no user ????? ${user}`)
      throw Error(`pas de user apres la creation`)
    }

    setUser(user);
    await SyncApp(user.user_token)

    const all_sports = await retrieveSports();
    setAllSports(all_sports)

    const sports = await retrieveSportsUser(user.id);
    setSports(sports)
  }

  const disconnect = async () => {
    const db = await getDb();

    await db.execute(REMOVE_ALL);

    setUser(undefined);
    setAllSports([])
    setSports([])
    setSession(false);
    setActualCycleId(0);
  }

  const authServices = {
    authUser,
    disconnect
  }

  const settings = {
    all_sports,
    sports,
    updateSport
  }

  return (
    <DataContext.Provider value={{ auth: { isConnected, user }, session, settings, actualCycleId, authServices, startNewSession, setActualCycleId }}>
      {children}
    </DataContext.Provider>
  )
}

export const getContext = () => {
  return useContext(DataContext);
}