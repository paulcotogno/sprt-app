import { createContext, useContext, useMemo, useState } from "react";
import { Outlet } from "react-router";
import { createSession, saveCycle, saveExercise } from "../services/sql.service";
import { getContext } from "./data";
import { SyncApp } from "../services/sync/down.service";

const CYCLE_NUMBER = 3;//to-do a recuperer des settings

interface Cycle {
  cycle_number: number,
  id: string,
  exercises: {
    id: string,
    sport_id: string,
    value: number,
    order_in_cycle: number
  }[]
}

interface Session {
  sessionId?: string,
  cycles: Cycle[]
}

interface ExerciseProps {
  sportId: string,
  value: number,
}

interface SessionContext {
  session: Session;
  helpers: {
    actualCycle?: Cycle
  },
  services: {
    initialize: () => void,
    endCycle: () => Promise<boolean>,
    addExercise: ({ sportId, value }: ExerciseProps) => void
  }
}

const SessionContext = createContext<SessionContext>({
  session: { sessionId: undefined, cycles: [] },
  helpers: { actualCycle: undefined },
  services: {
    initialize() { },
    endCycle() {
      return new Promise<boolean>((resolve) => {
        resolve(false);
      })
    },
    addExercise() { },
  }
})

export default function SessionProvider() {
  const { auth: { user } } = getContext();

  const [session, setSession] = useState<Session>({ sessionId: undefined, cycles: [] });

  const actualCycle = useMemo(() => {
    return [...session.cycles].pop();
  }, [session])

  const initialize = async () => {
    if (!user || session.sessionId) return;

    const newSessionId = await createSession(user.id);

    setSession({ sessionId: newSessionId, cycles: [] });
  }

  //Cycle
  const addNewCycle = async (cycle_number: number) => {
    if (!session.sessionId) return;

    const newCycle = await saveCycle(session.sessionId, cycle_number);

    if (!newCycle) {
      console.log('error create new cycle');
      return;
    }

    setSession({ ...session, cycles: [...session.cycles, { cycle_number: cycle_number, exercises: [], id: newCycle }] });
  }

  const endCycle = async () => {
    if (!actualCycle) {
      await addNewCycle(0)
      return false;
    }

    if (actualCycle.cycle_number < CYCLE_NUMBER - 1) {
      await addNewCycle(actualCycle.cycle_number + 1)
      return false;
    }

    return true;
  }

  //Exercise
  const addExercise = async ({ sportId, value }: ExerciseProps) => {
    if (!session.sessionId || !actualCycle) return;

    const newExercise = await saveExercise({ cycleId: actualCycle.id, sportId, value })

    if (!newExercise) {
      console.log('error when creating new exercise');
      return;
    }

    setSession({
      ...session, cycles: session.cycles.map(cycle => {
        if (cycle.cycle_number === actualCycle.cycle_number) {
          return {
            ...cycle, exercises: [...cycle.exercises, {
              id: newExercise,
              sport_id: sportId,
              value: value,
              order_in_cycle: cycle.exercises.length + 1
            }]
          }
        }

        return cycle;
      })
    })

    if(user) {
      SyncApp(user.user_token);
    }
  }

  const services = {
    initialize,
    endCycle,
    addExercise
  }

  const helpers = {
    actualCycle
  }

  return (
    <SessionContext.Provider value={{ session, helpers, services }}>
      <Outlet />
    </SessionContext.Provider>
  )
}

export const getSessionContext = () => {
  return useContext(SessionContext);
}