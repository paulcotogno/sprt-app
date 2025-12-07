import { v4 as uuid } from 'uuid';
import { getSportsUser } from "../sql.service";
import { updateOrCreateSportsUser } from './syncDown.service';

interface Sport {
  sport_id: string
}

export const updateSportUser = async (sports: Sport[], user_id: string) => {
  const alreadyExistingSportUser = await getSportsUser(user_id);

  // peut etre check avec le user_id ??????????
  const oldSportsUser = alreadyExistingSportUser.filter((Su) => !sports.find((sport) => sport.sport_id === Su.sport_id)).map((sportUser) => ({
    ...sportUser,
    updated_at: new Date().toISOString(),
    is_deleted: 1
  }))

  const newSportsUser = sports.map((sport) => {
    const oldSportsUser = alreadyExistingSportUser.find((sportsUser) => sportsUser.sport_id === sport.sport_id)

    return {
      id: oldSportsUser?.id || uuid(),
      sport_id: sport.sport_id,
      user_id: user_id,
      updated_at: new Date().toISOString(),
      synced_at: oldSportsUser?.synced_at || new Date(2020, 1, 1).toISOString(),
      is_deleted: 0
    }
  })

  await updateOrCreateSportsUser([...oldSportsUser, ...newSportsUser])
}