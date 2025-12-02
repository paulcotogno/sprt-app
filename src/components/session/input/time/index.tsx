import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { useTimer } from "../../../../hooks/timer";
import styles from './style.module.scss';

export default function InputTime({ setValue }: { value: number, setValue: Dispatch<SetStateAction<number>> }) {

  const { time, timeFormated, play, pause } = useTimer({ paused: true });

  const [isPaused, setIsPaused] = useState(true);

  useEffect(() => {
    setValue(time)
  }, [time])

  const playFnc = () => {
    setIsPaused(false)
    setValue(time);
    play();
  }

  const pauseFnc = () => {
    setIsPaused(true)
    setValue(time);
    pause();
  }

  return (
    <div className={styles.input_container}>
      <div onClick={() => isPaused ? playFnc() : pauseFnc()} className={`${styles.timer} ${isPaused ? styles.paused : ''}`}>
        <p>{timeFormated}</p>
        <Button text={isPaused ? 'play' : 'pause'} />
      </div>
    </div>
  )
}

const Button = ({ text }: { text: string }) => {
  return (
    <div className={styles.btn}>
      {text}
    </div>
  )
}