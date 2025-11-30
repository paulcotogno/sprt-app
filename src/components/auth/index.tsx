import { useEffect, useRef, useState } from "react";
import { getContext } from "../../providers/data"
import styles from './style.module.scss';
import { motion } from 'motion/react';
import { getDb } from "../../services/sql.service";
import { DROP_ALL } from "../../services/migration.service";

export default function AuthPage() {
  const { authServices: { authUser } } = getContext();

  const [type, setType] = useState<'login' | 'register'>('login');
  const [name, setName] = useState('');
  const [password, setPassword] = useState('');

  const [error, setError] = useState<string>();

  const [step, setStep] = useState<'username' | 'password'>('username');

  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!inputRef.current) return;

    inputRef.current.focus();
  }, [])

  const changePassword = async (val: string) => {
    if (password.length >= 6) {
      return;
    }

    const newPassword = password + val;

    setPassword(newPassword);

    if (password.length + 1 === 6) {
      console.log('test login ' + newPassword);
      await authUser({ type, name, password: newPassword }).catch((err) => {
        setError(JSON.stringify(err));
        setPassword('');
      });
    }
  }

  const returnPassword = () => {
    const passwordW = password.slice(0, -1);

    setPassword(passwordW);
  }

  const dropTables = async () => {
    const db = await getDb()

    db.execute(DROP_ALL);
  }

  return (
    <div className={styles.main}>
      <button onClick={dropTables}>DROP</button>

      <div className={styles.nav}>
        <motion.p onClick={() => setType('login')} animate={{ color: type === 'login' ? '#ffffff' : '#d9d9d9', display: step === 'password' && type === 'register' ? 'none' : 'block' }} className={styles.login}>login</motion.p>
        {step === 'username' && <span />}
        <motion.p onClick={() => setType('register')} animate={{ color: type === 'register' ? '#ffffff' : '#d9d9d9', display: step === 'password' && type === 'login' ? 'none' : 'block' }} className={styles.login}>register</motion.p>
        {
          step === 'password' &&
          <>
            <span />
            <p>{name}</p>
          </>
        }
      </div>

      <button onClick={() => { setStep('username'); setName(''); setPassword('') }}>clic</button>

      {
        step === 'username' &&
        <div className={styles.input}>
          <p className={styles.text}>username</p>
          <input ref={inputRef} type="text" name="name" value={name} onChange={(e) => setName(e.target.value)} />
          {
            name.length > 3 &&
            <div className={styles.button} onClick={() => setStep('password')}>next</div>
          }
        </div>
      }

      {
        step === 'password' &&
        <div className={styles.password}>
          {error && <p>{error}</p>}
          <PointsPassword password={password} />
          <div className={styles.passwordWrapper}>
            {
              new Array(10).fill('').map((_, index) => (
                <ButtonNumpad onChange={changePassword} index={index} />
              ))
            }
            <div onClick={returnPassword} className={styles.button}>{'<-'}</div>
          </div>
        </div>
      }
    </div>
  )
}

interface PointsPasswordProps {
  password: string;
}

const PointsPassword = ({ password }: PointsPasswordProps) => {


  return (
    <div className={styles.points}>
      {
        new Array(6).fill('').map((_, index) => (
          <motion.div animate={{
            background: index < password.length ? '#ffffff' : '#d9d9d9',
            scale: index < password.length ? 1 : 0.5
          }}
            transition={{ bounce: 1 }}
            key={index} className={styles.point} />
        ))
      }
    </div>
  )
}

interface ButtonNumpadProps {
  index: number,
  onChange: (val: string) => void,
}

const ButtonNumpad = ({ index, onChange }: ButtonNumpadProps) => {

  const numberShow = (index + 1) % 10;


  return (
    <motion.div whileTap={{ borderRadius: '32px', scale: 0.95 }} onPointerDown={() => onChange(`${numberShow}`)} key={index} className={styles.button}>
      {numberShow}
    </motion.div>
  )
}