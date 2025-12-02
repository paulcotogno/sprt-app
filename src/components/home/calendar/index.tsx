import clsx from 'clsx';
import { AnimatePresence, PanInfo, motion, useSpring, useTransform } from 'motion/react';
import { Dispatch, SetStateAction, useEffect, useMemo, useRef, useState } from 'react';
import { DetailsMonth, getDetailsOfDaysByMonth } from '../../../services/sql.service';
import styles from './style.module.scss';
import { getDateFormated } from '../../../utils';


interface Base {
  top: number,
  height: number,
  next: number,
  prev: number,
  nextHeight: number,
  prevHeight: number
}

export const Calendar = ({ changeDate, date }: { changeDate: Dispatch<SetStateAction<Date>>, date: Date }) => {
  const type = "MONTH";

  const [day, setDay] = useState<number>(new Date().getDate());
  const [month, setMonth] = useState<number>(new Date().getMonth());
  const [year, setYear] = useState<number>(new Date().getFullYear());


  /// ANIMATION
  const [dragging, setDragging] = useState(false);

  const getDaysFromMonth = (monthIndex: number) => {
    const monthNbDays = new Date(year, (month + monthIndex) + 1, 0).getDate();

    const days = [];

    for (let i = 1; i <= monthNbDays; i++) {
      const currentDay = new Date(year, (month + monthIndex), i);

      days.push({
        date_details: `${currentDay.getFullYear()}-${(currentDay.getMonth() + 1).toString().padStart(2, '0')}-${currentDay.getDate().toString().padStart(2, '0')}`,
        date: currentDay.toLocaleDateString('fr-FR'),
        day: i,
        month: (month + monthIndex),
        dayOfWeek: currentDay.getDay(),
        isToday: currentDay.getDate() === new Date().getDate()
      })
    }

    return days;
  }

  const dayInStr = useMemo(() => {
    const days = [];

    for (let i = -2; i < 3; i++) {
      const addDays = getDaysFromMonth(i);
      days.push(...addDays);
    }

    return days;
  }, [day, month, year])

  const [monthData, setMonthData] = useState<DetailsMonth[]>();

  const updateMonthDetails = async (month: number, year: number) => {
    const details = await getDetailsOfDaysByMonth(month, year);

    setMonthData(details);
  }

  useEffect(() => {
    updateMonthDetails(month, year);
  }, [month, year])

  const change = (t: "NXT" | "PRV") => {
    let newDay: Date;

    if (t === 'NXT') {
      newDay = new Date(year, month + (type === 'MONTH' ? 1 : 0), day);
    } else {
      newDay = new Date(year, month - (type === 'MONTH' ? 1 : 0), day);
    }

    setDay(newDay.getDate());
    setMonth(newDay.getMonth());
    setYear(newDay.getFullYear());
  }

  const weekDays = ["LUN", "MAR", "MER", "JEU", "VEN", "SAM", "DIM"];

  const [base, setBase] = useState<Base>({ height: 0, top: 0, next: 0, prev: 0, nextHeight: 0, prevHeight: 0 });

  const findBloc = (blocMonth: number, blocDay: number) => {
    const dateToFind = new Date(year, blocMonth, blocDay).toLocaleDateString('fr-FR');

    const firstDayElem = document.getElementById(`bloc-${dateToFind}`)?.getBoundingClientRect();

    return firstDayElem;
  }

  useEffect(() => {
    //container
    const getContainerBox = document.getElementById(`bloc-${dayInStr[0].date}`)?.parentElement?.getBoundingClientRect();

    //elems
    const firstDayElem = findBloc(month, 1);
    const lastDayElem = findBloc(month + 1, 0);

    //next
    const nextDayElem = findBloc(month - 1, 1);
    const lastNextDayElem = findBloc(month, 0);

    //prev
    const prevDayElem = findBloc(month + 1, 1);
    const lastPrevDayElem = findBloc(month + 2, 0);

    if (!firstDayElem || !getContainerBox || !lastDayElem || !nextDayElem || !prevDayElem || !lastNextDayElem || !lastPrevDayElem) return;

    setBase({
      top: firstDayElem.top - getContainerBox.top - 4,
      height: lastDayElem.bottom - firstDayElem.top + 4,
      next: firstDayElem.top - prevDayElem.top,
      prev: firstDayElem.top - nextDayElem.top,
      prevHeight: lastNextDayElem.bottom - nextDayElem.top + 4,
      nextHeight: lastPrevDayElem.bottom - prevDayElem.top + 4
    })
  }, [dayInStr])

  const checkIfActualMonth = (month: number) => {
    const actualMonth = new Date().getMonth()

    return month === actualMonth;
  }

  const clicToday = () => {
    const today = new Date()

    changeDate(today)

    setDay(today.getDate())
    setMonth(today.getMonth())
    setYear(today.getFullYear())
  }

  return (
    <div>
      <div className={styles.infos}>
        <div className={styles.info}>
          <div className={styles.calendar}>{new Date(year, month, day).toLocaleString('fr-FR', { month: 'long' })} {year}</div>
          <AnimatePresence>
            {(getDateFormated(date) !== getDateFormated(new Date()) || !checkIfActualMonth(month)) &&
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className={styles.return} onClick={clicToday}>today</motion.div>}
          </AnimatePresence>
        </div>
        <div className={styles.days}>
          {
            new Array(7).fill('').map((_, index) => (
              <div key={index} className={styles.day}>{weekDays[index]}</div>
            ))
          }
        </div>
      </div>
      <CalendarGrid change={change} month={month} base={base} dragging={dragging} setDragging={setDragging}>
        {
          new Array(200).fill('').map((_, index) => (
            <CalendarDay changeDate={changeDate} date={date} key={index} day={dayInStr[index]} dragging={dragging} data={monthData} month={month} />
          ))
        }
      </CalendarGrid>
    </div>
  )
}

interface Day {
  date: string;
  date_details: string;
  day: number;
  month: number;
  dayOfWeek: number;
  isToday: boolean;
}

const CalendarDay = ({ day, month, data, dragging, changeDate, date }: { day: Day | undefined, dragging: boolean, month: number, data?: DetailsMonth[], changeDate: Dispatch<SetStateAction<Date>>, date: Date }) => {
  if (!day) return;

  const actualDate = new Date(Number(day.date_details.split('-')[0]), day.month, day.day)

  const dataDay = data?.find((d) => d.session_date === day?.date_details);

  const maxExosInThisMonth = data?.reduce((d, c) => Math.max(c.total_exercises, d), 0)

  const cp = useSpring(0);

  const d = useTransform(cp, (o) => `circle(${o}% at center)`);

  useEffect(() => {
    if (!dataDay || !maxExosInThisMonth) return;

    if (dataDay.session_date.split('-')[1] !== (month + 1).toString()) {
      cp.set(0)
    } else {
      cp.set(dataDay.total_exercises / maxExosInThisMonth * 50)
    }
  }, [month, data, dragging, day, dataDay])

  return (
    <motion.div
      initial={{ background: "#f0ede6", color: "#0e0e0e" }}
      animate={{
        background: dragging ? '#f0ede6' : (day.month === month) ? '#f0ede6' : '#f7f6f2',
        color: dragging ? '#0e0e0e' : (day.month === month) ? '#0e0e0e' : '#e2e0e0ff'
      }}
      onClick={() => changeDate(actualDate)}

      key={day.date}
      className={clsx(styles.element, (day.month === month) && styles.current)} id={`bloc-${day.date}`}
      style={{ "--day": day.dayOfWeek === 0 ? 7 : day.dayOfWeek, "--data": data } as React.CSSProperties}>
      <p className={getDateFormated(date) === getDateFormated(actualDate) ? styles.current : ''} style={{ '--background': dragging ? '#0e0e0e' : (day.month === month) ? '#0e0e0e' : '#e2e0e0ff' } as React.CSSProperties}>
        <div className={styles.span}>{day.day}</div>
        <motion.div
          style={{
            clipPath: d
          }}
          className={`${styles.span} ${styles.icon}`}>{day.day}</motion.div>
      </p>
    </motion.div>
  )
}

interface CalendarGrid {
  children: React.ReactElement[],
  base: Base,
  change: (t: "NXT" | "PRV") => void,
  month: number,
  dragging: boolean,
  setDragging: (v: boolean) => void,
}

const CalendarGrid = ({ children, change, month, base, setDragging }: CalendarGrid) => {
  const [snapBack, setSnapBack] = useState<number>(0);
  const [height, setHeight] = useState<number | undefined>();
  const [anim, setAnim] = useState<boolean>(true);

  const container = useRef<HTMLDivElement>(null);

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const offset = info.offset.y;
    const velocity = info.velocity.y;

    if (offset < -100 || velocity < -500) {
      setSnapBack(base.next);
      setHeight(base.nextHeight);
      //setTop(-base.nextTop);
      //addChangeColor
      setTimeout(() => {
        setAnim(false)
        change("NXT")
      }, 300)
    } else if (offset > 100 || velocity > 500) {
      setSnapBack(base.prev);
      setHeight(base.prevHeight);
      //setTop(-base.prevTop);
      //addChangeColor
      setTimeout(() => {
        setAnim(false);
        change("PRV");
      }, 300)
    }

    setTimeout(() => {
      setDragging(false)
    }, 300)
  }

  useEffect(() => {
    if (!container.current) return;

    //container.current.style.top = `-${base.top}px`;
    container.current.style.transform = 'none';

    setSnapBack(0);
    setAnim(true);
  }, [base])

  return (
    <motion.div layout className={styles.grid_container}
      animate={{ height: height || base.height }}
    >
      <motion.div
        ref={container}
        className={styles.grid}
        key={month}
        animate={anim && {
          y: snapBack,
        }}
        onDrag={() => setDragging(true)}
        style={{
          top: -base.top
        }}
        transition={{ duration: 0.3 }}
        drag="y"
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={0.8}
        onDragEnd={handleDragEnd}
      >
        {children}
      </motion.div>
    </motion.div>
  )
}