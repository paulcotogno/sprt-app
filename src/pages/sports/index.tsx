import { Sports } from '../../components/sports'
import style from './style.module.scss'

export default function SportsPage() {

  return (
    <div className={style.wrapper}>
      <Sports />
    </div>
  )
}