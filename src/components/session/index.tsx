import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { getContext } from "../../providers/data";
import { getSessionContext } from "../../providers/session";

import { useTimer } from "../../hooks/timer";
import { DetailsHistory, getDetailHistoryBySport } from "../../services/sql.service";
import { Input } from "./input";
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

const Timer = ({ className }: { className: string }) => {
  const { timeFormated } = useTimer({});

  return (
    <p className={className}>{timeFormated}</p>
  )
}

const Cycle = () => {
  const { helpers: { actualCycle }, services: { addExercise } } = getSessionContext();
  const { settings: { sports } } = getContext();

  const [value, setValue] = useState<number>(0);

  if (!actualCycle) return;

  const nxtExercise = () => {
    addExercise({ sportId: sports[actualCycle.exercises.length].id, value });
    setValue(0);
  }

  const [detailsHistory, setDetailsHistory] = useState<DetailsHistory[]>([]);

  useEffect(() => {
    getDetailHistoryBySport().then((details) => setDetailsHistory(details))
  }, [actualCycle.id])

  if (actualCycle.exercises.length === sports.length) return <MidCycleScreen />

  return (
    <>
      <div className={styles.bubble}>
        {new Date().toLocaleDateString('en-US', { day: "numeric", month: "long" })}
        {` - `}
        {`${actualCycle.cycle_number + 1}e cycle`}
      </div>
      <div className={styles.top}>
        {sports[actualCycle.exercises.length].type !== 'TIME' && <Timer key={sports[actualCycle.exercises.length].name} className={styles.timer} />}
        <p>{sports[actualCycle.exercises.length].name}</p>
      </div>
      <div style={{ width: '100%' }}>
        <DetailsBySport sportId={sports[actualCycle.exercises.length].id} details={detailsHistory} />
        <Input value={value} setValue={setValue} type={sports[actualCycle.exercises.length].type} />
        {
          value > 0 && <NxtBtn nextFnc={nxtExercise} />
        }
      </div>
    </>
  )
}

const DetailsBySport = ({ sportId, details }: { sportId: string, details: DetailsHistory[] }) => {
  const detail = details.find((d) => d.id === sportId);

  if (!detail) return <p>go go go</p>;

  return (
    <div className={styles.infos}>
      <div className={styles.info}>
        <p>avg.</p>
        <p className={styles.nmb}>{Math.round(detail.total_sport_value / detail.exercises_count)}</p>
      </div>
      <div className={styles.info}>
        <p>max.</p>
        <p className={styles.nmb}>{detail.max_sport_value}</p>
      </div>
    </div>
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

  if (!actualCycle) return;

  return (
    <div className={styles.endCycle}>
      <div className={styles.bubble}>
        {new Date().toLocaleDateString('en-US', { day: "numeric", month: "long" })}
        {` - `}
        {`${actualCycle.cycle_number + 1}e cycle`}
      </div>
      <div className={styles.top}>
        <Timer className={styles.timer} />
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