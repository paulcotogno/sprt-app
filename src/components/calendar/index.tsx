import clsx from 'clsx';
import { AnimatePresence, PanInfo, motion, motionValue, useAnimate, useTransform } from 'motion/react';
import { Dispatch, SetStateAction, useEffect, useMemo, useRef, useState } from 'react';
import { DetailsMonth, getDetailsOfDaysByMonth } from '../../services/sql.service';
import { getDateFormated } from '../../utils';
import styles from './style.module.scss';


interface Base {
  top: number,
  height: number,
  next: number,
  prev: number,
  nextHeight: number,
  prevHeight: number
}

interface DaysOfMonth {
  date_details: string;
  date: string;
  day: number;
  month: number;
  dayOfWeek: number;
  isToday: boolean;
}

export const Calendar = ({ changeDate, date }: { changeDate: Dispatch<SetStateAction<Date>>, date: Date }) => {
  const type = "MONTH";

  const [day, setDay] = useState<number>(new Date().getDate());
  const [month, setMonth] = useState<number>(new Date().getMonth());
  const [year, setYear] = useState<number>(new Date().getFullYear());

  const fakeCalendar = useRef<HTMLDivElement>(null);

  const [fakeDayInMonth, setFakeDayInMonth] = useState<DaysOfMonth[]>([]);
  const [dayInMonth, setDayInMonth] = useState<DaysOfMonth[]>([]);

  const [base, setBase] = useState<Base>({ height: 0, top: 0, next: 0, prev: 0, nextHeight: 0, prevHeight: 0 });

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

  useEffect(() => {
    const days = [];

    for (let i = -2; i < 3; i++) {
      const addDays = getDaysFromMonth(i);
      days.push(...addDays);
    }

    setFakeDayInMonth(days);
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

  const findBloc = (blocMonth: number, blocDay: number) => {
    const dateToFind = new Date(year, blocMonth, blocDay).toLocaleDateString('fr-FR');

    const firstDayElem = document.getElementById(`bloc-${dateToFind}`)?.getBoundingClientRect();

    return firstDayElem;
  }

  useEffect(() => {
    if (fakeDayInMonth.length === 0) return;

    //container
    const getContainerBox = document.getElementById(`bloc-${fakeDayInMonth[0].date}`)?.parentElement?.getBoundingClientRect();;

    //elems
    const firstDayElem = findBloc(month, 1);
    const lastDayElem = findBloc(month + 1, 0);

    //next
    const prevDayElem = findBloc(month - 1, 1);
    const lastPrevDayElem = findBloc(month, 0);

    //prev
    const nextDayElem = findBloc(month + 1, 1);
    const lastNextDayElem = findBloc(month + 2, 0);

    if (!firstDayElem || !getContainerBox || !lastDayElem || !nextDayElem || !prevDayElem || !lastNextDayElem || !lastPrevDayElem) return;

    const height = lastDayElem.bottom - firstDayElem.top;

    const top = lastDayElem.bottom - getContainerBox.bottom;

    const nextHeight = lastNextDayElem.bottom - nextDayElem.top;

    const next = lastDayElem.bottom - lastNextDayElem.bottom;

    const prevHeight = lastPrevDayElem.bottom - prevDayElem.top;

    const prev = lastDayElem.bottom - lastPrevDayElem.bottom;

    setBase({
      top,
      height,
      next,
      prev,
      prevHeight,
      nextHeight
    })

    setDayInMonth(fakeDayInMonth)
  }, [fakeDayInMonth])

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
    <div style={{ position: 'relative' }}>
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
      <div className={clsx(styles.grid_container)}
        style={{ left: '-9px', top: '0px', width: '100%', height: 'auto', opacity: 0, zIndex: '-9999', position: 'absolute' }}
      >
        <div className={styles.grid} ref={fakeCalendar}>
          {
            fakeDayInMonth.map((day) => (
              <div key={day.date} className={styles.element} id={`bloc-${day.date}`} style={{ "--day": day.dayOfWeek === 0 ? 7 : day.dayOfWeek } as React.CSSProperties}>
                <div className={styles.span}>{day.day}</div>
              </div>
            ))
          }
        </div>
      </div>
      <CalendarGrid change={change} month={month} base={base}>
        {
          dayInMonth.map((day) => (
            <CalendarDay key={day.date} changeDate={changeDate} date={date} day={day} data={monthData} month={month} />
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

const CalendarDay = ({ day, month, data, changeDate, date }: { day: Day, month: number, data?: DetailsMonth[], changeDate: Dispatch<SetStateAction<Date>>, date: Date }) => {
  const actualDate = new Date(Number(day.date_details.split('-')[0]), day.month, day.day)

  const isToday = useMemo(() => {
    return getDateFormated(date) === getDateFormated(actualDate)
  }, [date])

  const [_, animate] = useAnimate();

  const cp = motionValue(0);

  const d = useTransform(cp, (o) => `circle(${o}% at center)`);

  useEffect(() => {
    const maxExosInThisMonth = data?.reduce((d, c) => Math.max(c.total_exercises, d), 0)
    const dataDay = data?.find((d) => d.session_date === day?.date_details);

    if (!dataDay || !maxExosInThisMonth) return;

    if (dataDay.session_date.split('-')[1] !== (month + 1).toString()) {
      animate(cp, 0)
    } else {
      animate(cp, dataDay.total_exercises / maxExosInThisMonth * 40 + 30)
    }
  }, [month, data, day])

  return (
    <div
      onClick={() => changeDate(actualDate)}
      className={clsx(styles.element, (day.month === month) && styles.current, isToday && styles.currentElem)}
      style={{ "--day": day.dayOfWeek === 0 ? 7 : day.dayOfWeek } as React.CSSProperties}>
      <div className={styles.span}>{day.day}</div>
      <motion.div
        style={{
          clipPath: d
        }}
        className={`${styles.span} ${styles.icon}`}>{day.day}</motion.div>
    </div>
  )
}

interface CalendarGrid {
  children: React.ReactElement[],
  base: Base,
  change: (t: "NXT" | "PRV") => void,
  month: number
}

const CalendarGrid = ({ children, change, base }: CalendarGrid) => {
  const [_, animate] = useAnimate();

  const height = motionValue(base.height || 10000)

  const y = motionValue(0);

  const yCalendar = useTransform(y, (val) => val + -base.top)

  const handlePan = (_: MouseEvent, info: PanInfo) => {
    y.set(info.offset.y)
  }

  useEffect(() => {
    y.set(0)
  }, [base])

  const handlePanEnd = (_: MouseEvent, info: PanInfo) => {
    if (Math.abs(info.offset.y) > 100 || Math.abs(info.velocity.y) > 500) {
      animate(height, info.offset.y < 0 ? base.nextHeight : base.prevHeight)
      animate(y, info.offset.y < 0 ? base.next : base.prev, {
        onComplete() {
          change(info.offset.y < 0 ? 'NXT' : 'PRV')
        },
      })
    } else {
      animate(y, 0, {
        type: 'spring', stiffness: 300, damping: 30
      })
    }
  }

  return (
    <motion.div className={styles.grid_container}
      style={{ height }}
    >
      <motion.div
        className={styles.grid}
        onPan={handlePan}
        onPanEnd={handlePanEnd}
        style={{
          y: yCalendar
        }}
      >
        {children}
      </motion.div>
    </motion.div>
  )
}