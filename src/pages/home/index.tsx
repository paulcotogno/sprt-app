import { Link } from 'react-router';

import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { getContext } from '../../providers/data';
import { Settings } from '../../components/settings';
import { Calendar } from '../../components/calendar';
import { SportDetail } from '../../components/sportDetail';
import AuthPage from '../auth';
import SportsPage from '../sports';

import styles from './style.module.scss';

export default function Home() {
  const { auth: { user, isConnected }, settings: { sports } } = getContext();

  const [settingsOpen, setSettingsOpen] = useState(false);

  const [dateSelected, setDateSelected] = useState(new Date());

  if (!isConnected) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', width: '100vw' }}>
      <p>waiting</p>
    </div>
  )

  if (isConnected && !user) return <AuthPage />

  if (sports.length === 0) return <SportsPage />

  return (
    <>
      <motion.div animate={{ scale: settingsOpen ? 0.95 : 1 }} style={{}} transition={{ bounce: 0, duration: 0.2, ease: 'easeOut' }} className={styles.container}>
        <SportDetail day={dateSelected} />
        <Calendar changeDate={setDateSelected} date={dateSelected} />
        <div className={styles.btm_btn}>
          <Link to="/session" className={styles.btn}>BEGIN</Link>
          <div className={styles.btn} onClick={() => setSettingsOpen(true)}>P</div>
        </div>
      </motion.div>
      <AnimatePresence>
        {settingsOpen && <Settings close={() => setSettingsOpen(false)} />}
      </AnimatePresence>
    </>
  )
}
