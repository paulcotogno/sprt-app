import { Dispatch, SetStateAction, useEffect, useState } from "react";

import { motion, PanInfo, useMotionValue, useTransform } from "motion/react";
import styles from './style.module.scss';

export default function InputNb({ value, setValue }: { value: number, setValue: Dispatch<SetStateAction<number>> }) {
  const [val, setVal] = useState<number>(value);

  const nb = useMotionValue(val);
  
  useEffect(() => {
    setValue(val);
  }, [val])
  
  useEffect(() => {
    nb.jump(value);
    setVal(value);
  }, [value])

  const roundedValue = useTransform(nb, Math.round);

  const displayValue = useTransform(roundedValue, (latest) =>
    latest.toString().padStart(2, '0')
  );

  const onDrag = (_: MouseEvent, info: PanInfo) => {
    let number = (info.offset.y / 20) + val;
    nb.set(number < 0 ? 0 : (number > 99 ? 99 : number));
  }

  const onDragEnd = () => {
    setVal(roundedValue.get());
  }

  return (
    <div className={styles.input_container}>
      <motion.p
        drag="y" whileDrag={{ opacity: 0.9, scale: 0.8 }}
        onDrag={onDrag} onDragEnd={onDragEnd}
        dragConstraints={{ top: 0, bottom: 0 }}
        dragElastic={{ bottom: roundedValue.get() === 99 ? 0 : 0.1, top: roundedValue.get() === 0 ? 0 : 0.1 }}
      >
        {displayValue}
      </motion.p>
    </div>
  )
}