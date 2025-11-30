import { motion, PanInfo, useMotionValue, useTransform } from 'motion/react';

import arrow from '../../../assets/arrow.svg';
import styles from './style.module.scss';

export default function NxtBtn({ nextFnc }: { nextFnc: () => void }) {
  const x = useMotionValue(0);

  const background = useTransform(x, [0, 200], [
    "#f7f6f2",
    "#000000"
  ])

  const opacity = useTransform(x, [0, 200], [0, 1])

  const onDragEnd = (_: MouseEvent, info: PanInfo) => {
    if ((x.get() + info.velocity.x > 300 && x.get() > 120) || (x.get() > 180 && info.velocity.x < 200)) {
      x.jump(0);
      nextFnc();
    }
  }

  return (
    <motion.div className={styles.nxt_btn}>
      <motion.img src={arrow} />
      <motion.div className={styles.background} style={{ background, opacity }} />
      <motion.div drag="x" onDragEnd={onDragEnd} style={{ x }} dragElastic={{ left: 0, right: 0.8 }} dragConstraints={{ right: 0, left: 0 }} className={styles.drag}>
        <p>NXT</p>
      </motion.div>
    </motion.div>
  )
}