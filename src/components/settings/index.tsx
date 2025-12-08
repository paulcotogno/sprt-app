import { motion, motionValue, PanInfo, useTransform, Variants } from 'motion/react'
import styles from './style.module.scss'
import { getContext } from '../../providers/data'
import { SyncApp } from '../../services/sync.service';
import { Sports } from '../sports';


export const Settings = ({ close }: { close: () => void }) => {
  const y = motionValue(0);

  const opacity = useTransform(y, [0, 500], [1, 0]);

  const yFormat = useTransform(y, [0, 500], [0, 1]);

  const backdropFilter = useTransform(yFormat, (blur) => `blur(${(1 - blur) * 40}px)`)

  const variants: Variants = {
    hidden: {
      y: 800
    },
    visible: {
      y: 0
    }
  }

  const dragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (info.offset.y > 200) {
      close()
    }
  }

  return (
    <div className={styles.settings}>
      <motion.div onClick={close} style={{ backdropFilter }} transition={{ bounce: 0, ease: 'easeOut' }} className={styles.backdrop} />
      <motion.div drag='y' style={{ y, opacity }} onDragEnd={dragEnd} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={{ top: 0, bottom: 0.8 }} variants={variants} exit="hidden" initial="hidden" animate="visible" transition={{ bounce: 0 }} className={styles.container}>
        <Info />
      </motion.div>
    </div>
  )
}

const Info = () => {
  const { auth: { user }, authServices: { disconnect } } = getContext();

  if (!user) return;

  return (
    <>
      <div className={styles.line} />
      <div className={styles.top}>
        <div className={styles.user}>
          <p>Hi {user.name},</p>
          <div className={styles.btn}>change password</div>
          <div className={styles.btn}>disconnect all devices</div>
        </div>
        <div className={styles.disconnect} onClick={disconnect}>disconnect</div>
        <div className={styles.sync}>
          <p>last synced: {user.synced_at}</p>
          <div className={styles.btn} onClick={() => SyncApp(user.user_token)}>sync now</div>
        </div>
      </div>
      <div className={styles.sports}>
        <Sports />
      </div>
    </>
  )
}