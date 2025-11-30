import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { getContext } from "../../providers/data";
import { getSessionContext } from "../../providers/session";

import InputNb from "./input";
import NxtBtn from "./nxtBtn";
import styles from './style.module.scss';

export default function Session() {
  const { session, helpers: { actualCycle }, services: { initialize, endCycle } } = getSessionContext();
  const { auth: { user } } = getContext();

  useEffect(() => {
    initialize();
  }, [user?.id])

  if (!session.sessionId) return <p>no sessionId</p>

  if (!actualCycle) endCycle();

  return (
    <div className={styles.session}>
      {
        actualCycle && <Cycle />
      }
    </div>
  )
}

const Cycle = () => {
  const { helpers: { actualCycle }, services: { addExercise } } = getSessionContext();
  const { settings: { sports } } = getContext();

  const [value, setValue] = useState<number>(0);

  if (!actualCycle) return;

  const nxtExercise = () => {
    console.log(sports);

    addExercise({ sportId: sports[actualCycle.exercises.length].id, value });
    setValue(0);
  }

  if (actualCycle.exercises.length === sports.length) return <MidCycleScreen />

  return (
    <>
      <div className={styles.bubble}>
        {new Date().toLocaleDateString('en-US', { day: "numeric", month: "long" })}
        {` - `}
        {`${actualCycle.cycle_number + 1}e cycle`}
      </div>
      <div className={styles.top}>
        <p className={styles.timer}>2:31</p>
        <p>{sports[actualCycle.exercises.length].name}</p>
      </div>
      <div style={{ width: '100%' }}>
        <InputNb value={value} setValue={setValue} />
        {
          value > 0 && <NxtBtn nextFnc={nxtExercise} />
        }
      </div>
      <div className={styles.infos}>
        <div className={styles.info}>
          <p>avg.</p>
          <p className={styles.nmb}>13</p>
        </div>
        <div className={styles.info}>
          <p>max.</p>
          <p className={styles.nmb}>15</p>
        </div>
      </div>
    </>
  )
}

const MidCycleScreen = () => {
  const navigate = useNavigate();

  const { helpers: { actualCycle }, services: { endCycle } } = getSessionContext();
  const { settings: { sports } } = getContext();

  const newCycle = async () => {
    const quit = await endCycle();

    if (quit) navigate('/');
  }

  // recuperer les stats depuis le provider general
  // montrer par rapport a la moyenne pour les exos
  // montrer le temps qu'on passe sur le middle screen

  if (!actualCycle) return;

  return (
    <div className={styles.endCycle}>
      <div className={styles.bubble}>
        {new Date().toLocaleDateString('en-US', { day: "numeric", month: "long" })}
        {` - `}
        {`${actualCycle.cycle_number + 1}e cycle`}
      </div>
      <div className={styles.top}>
        <p className={styles.timer}>2:31</p>
      </div>
      <div className={styles.sports}>
        {
          sports.map(sport => (
            <div key={sport.id} className={styles.sportContainer} style={{ '--percent': Math.round((actualCycle.exercises.find(exercise => exercise.sport_id === sport.id)!.value / 25) * 100) } as React.CSSProperties}>
              <div className={styles.backdrop} />
              <div className={styles.sliderContainer}>
                <p>{actualCycle.exercises.find(exercise => exercise.sport_id === sport.id)?.value}</p>
                <div className={styles.line} />
                <p>{Math.round((actualCycle.exercises.find(exercise => exercise.sport_id === sport.id)!.value / 25) * 100)}%</p>
              </div>
              <p className={styles.name}>{sport.name}</p>
            </div>
          ))
        }
      </div>
      <NxtBtn nextFnc={newCycle} />
    </div>
  )
}