import { useState } from "react";
import { getContext } from "../../providers/data";
import { getSportsInterface } from "../../services/sql.service";

import { v4 as uuid } from 'uuid';

import style from './style.module.scss';

export function Sports() {
  const { settings: { all_sports, sports, updateSport }, auth: { user } } = getContext();

  const clic = (Sus: getSportsInterface[]) => {
    if (!user) return;

    updateSport({
      sportsUser:
        Sus.map((Su) => ({
          user_id: user.id,
          sport_id: Su.id,
          id: uuid(),
          updated_at: new Date().toISOString(),
          synced_at: new Date(2020, 1, 1).toISOString(),
          is_deleted: 0
        }))
    })
  }

  const [SportsSelected, setSports] = useState<getSportsInterface[]>(sports);

  const changeSport = (add: boolean, sport: getSportsInterface) => {
    if (add) {
      setSports([...SportsSelected, sport])
    } else {
      setSports(SportsSelected.filter((s) => {
        if (s.id === sport.id) return false;
        return s
      }))
    }
  }

  return (
    <div className={style.container}>
      <div className={style.sports}>
        {
          SportsSelected.map((sport) => <SportElem add={false} changeSport={changeSport} key={sport.id} sport={sport} />)
        }
      </div>
      {
        SportsSelected.length > 0 &&
        <div onClick={() => clic(SportsSelected)} className={style.button}>save</div>
      }
      <div className={style.all_sports}>
        <div className={style.scroll}>
          {
            all_sports.filter((sport) => !SportsSelected.find((sS) => sS.id === sport.id)).map((sport) =>
              <SportElem add={true} changeSport={changeSport} key={sport.id} sport={sport} />
            )
          }
        </div>
      </div>
    </div>
  )
}

const SportElem = ({ sport, changeSport, add }: { add: boolean, sport: getSportsInterface, changeSport: (add: boolean, sport: getSportsInterface) => void; }) => {

  const clic = () => {
    changeSport(add, sport)
  }

  return (
    <div onClick={clic} className={style.element}>
      <span>{sport.name}</span>
      <p>{sport.type}</p>
    </div>
  )
}