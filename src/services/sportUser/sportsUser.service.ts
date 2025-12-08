import { v4 as uuid } from 'uuid';
import { getDb, getSportsUser } from "../sql.service";
import { SportUserDb } from '../../types/sql';

interface Sport {
  sport_id: string
}

async function updateOrCreateSportsUser(batch: SportUserDb[]) {
  const columns = ['id', 'sport_id', 'user_id', 'order_index', 'updated_at', 'synced_at', 'is_deleted'];
  const placeholdersPerRow = `(${columns.map(() => '?').join(', ')})`;

  const placeholders = batch.map(() => placeholdersPerRow).join(', ');

  const values: (string | number)[] = [];
  batch.forEach((su) => {
    values.push(
      su.id,
      su.sport_id,
      su.user_id,
      su.order_index,
      su.updated_at,
      su.synced_at,
      su.is_deleted
    )
  })

  const sql = `
    INSERT INTO SportUser (${columns.join(', ')})
    VALUES ${placeholders}
    ON CONFLICT(id) DO UPDATE SET
      sport_id = excluded.sport_id,
      user_id = excluded.user_id,
      order_index = excluded.order_index,
      updated_at = excluded.updated_at,
      synced_at = excluded.synced_at,
      is_deleted = excluded.is_deleted
  `;

  const db = await getDb();

  await db.execute(sql, values);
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
      order_index: 0,
      updated_at: new Date().toISOString(),
      synced_at: oldSportsUser?.synced_at || new Date(2020, 1, 1).toISOString(),
      is_deleted: 0
    }
  })

  await updateOrCreateSportsUser([...oldSportsUser, ...newSportsUser])
}