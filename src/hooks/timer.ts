import { useEffect, useMemo, useRef, useState } from 'react';

export const useTimer = ({ paused }: { paused?: boolean }) => {
  const timeClassActive = useRef<Time>(null);

  const [time, setTime] = useState(0)

  class Time {
    private startTime: number;
    private elapsedTime: number;
    private timeInSeconds: number;
    private paused: boolean;

    constructor() {
      this.startTime = 0;
      this.elapsedTime = 0;
      this.timeInSeconds = 0;
      this.paused = paused || false;
    }

    public initiateTime() {
      this.startTime = performance.now()
    }

    public updateTime(time: number) {
      if (!this.paused) {
        this.elapsedTime = time - this.startTime;
        this.timeInSeconds = Math.round((time - this.startTime) / 1000);
      }
    }

    public getTime() {
      return this.timeInSeconds;
    }

    public pause() {
      this.paused = true;
    }

    public play() {
      this.startTime = performance.now() - this.elapsedTime
      this.paused = false;
    }

    public reset() {
      this.startTime = performance.now()
    }
  }

  const timeFormated = useMemo(() => {
    const seconds = `${time % 60}`.padStart(2, "0")
    const minutes = Math.trunc(time / 60)

    return `${minutes}:${seconds}`
  }, [time])

  useEffect(() => {
    let animationId = 0;

    const newTime = new Time()
    newTime.initiateTime()
    timeClassActive.current = newTime

    const animate = (time: number) => {
      if (timeClassActive.current) {
        timeClassActive.current.updateTime(time)
        setTime(timeClassActive.current.getTime())
      }

      animationId = requestAnimationFrame(animate)
    }

    animationId = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(animationId)
    }
  }, [])

  function reset() {
    if (!timeClassActive.current) return

    timeClassActive.current.reset()
  }

  function pause() {
    if (!timeClassActive.current) return

    timeClassActive.current.pause()
  }

  function play() {
    if (!timeClassActive.current) return

    timeClassActive.current.play()
  }

  return { time, reset, timeFormated, pause, play }
}