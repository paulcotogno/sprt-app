import { Dispatch, SetStateAction } from "react"
import InputNb from "./number"
import InputTime from "./time"

interface InputProps {
  value: number,
  setValue: Dispatch<SetStateAction<number>>,
  //TODO Regardez quoi faire pour automatiquement sort avec les sporttype de la db
  type: string
}

export const Input = ({ value, setValue, type }: InputProps) => {

  if (type === 'REP')
    return <InputNb value={value} setValue={setValue} />
  else if (type === 'TIME')
    return <InputTime value={value} setValue={setValue} />
 
  return <p>bah alors</p>
}