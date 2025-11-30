import { Link } from 'react-router';

import { getContext } from '../../providers/data';
import AuthPage from '../auth';
import { Calendar } from './calendar';
import SportDetail from './sportDetail';
import styles from './style.module.scss';

export default function Home() {
  const { auth: { user, isConnected }, authServices: { disconnect } } = getContext();

  if (!isConnected) return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', width: '100vw' }}>
      <p>waiting</p>
    </div>
  )

  if (isConnected && !user) return <AuthPage />

  return (
    <div className={styles.container}>
      <SportDetail />
      <Calendar />
      <div className={styles.btm_btn}>
        <Link to="/session" className={styles.btn}>BEGIN</Link>
        <div className={styles.btn} onClick={disconnect}>P</div>
      </div>
    </div>
  )
}
