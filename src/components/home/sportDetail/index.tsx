import { useEffect, useState } from "react";
import { getContext } from "../../../providers/data";

import { motion } from "motion/react";
import { getDetailBySportByDay, getDetailHistoryBySport } from "../../../services/sql.service";
import styles from './style.module.scss';

interface SportDetails {
  id: string,
  today: number,
  average: number,
  percent: number
}

export default function SportDetail({ day = new Date() }: { day?: Date }) {
  const { settings: { sports } } = getContext();

  const [details, setDetails] = useState<SportDetails[]>();

  const getDetails = async () => {
    const todayDetails = await getDetailBySportByDay(day)

    const history = await getDetailHistoryBySport();

    let d: SportDetails[] = [];

    history.forEach((h) => {
      const todayDetail = todayDetails.find((tD) => tD.id === h.id);

      const averageNumber = Math.round(h.total_sport_value / h.exercises_count)

      if (!todayDetail) {
        d.push({
          id: h.id,
          today: 0,
          average: averageNumber,
          percent: 0
        })
        return;
      }

      const todayNumber = Math.round(todayDetail?.total_sport_value / todayDetail?.exercises_count)

      d.push({
        id: h.id,
        today: todayNumber,
        average: averageNumber,
        percent: Math.round(todayNumber / averageNumber * 100)
      })
    })

    setDetails(d)
  }

  useEffect(() => {
    getDetails();
  }, [day])

  return (
    <div className={styles.sportDetail} onClick={getDetails}>
      <h1>{day.toLocaleDateString('fr-Fr', { day: "2-digit", month: 'long' })}</h1>
      <div className={styles.container}>
        {
          sports.map(sport => (
            <div key={sport.id} className={styles.wrapper}>
              <div className={styles.slider}>
                <div className={styles.backdrop} />
                <motion.div
                  initial={{
                    height: '0%'
                  }}
                  animate={{
                    height: `${Math.min((details?.find((d) => d.id === sport.id)?.percent || 0), 100)}%`
                  }}
                  className={styles.slide}>
                  <div className={styles.data}>
                    <p>{details?.find((d) => d.id === sport.id)?.percent}%</p>
                    <p>{details?.find((d) => d.id === sport.id)?.today}</p>
                  </div>
                </motion.div>
              </div>
              <p>{sport.name}</p>
            </div>
          ))
        }
      </div>
    </div>
  )
}