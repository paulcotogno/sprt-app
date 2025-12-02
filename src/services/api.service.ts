import { ErrorServer } from "../types/api";

const backend = 'https://sprt.paulcotogno.com'
//'https://sprt.paulcotogno.com';

export async function fetchApi<T>(input: string, init?: RequestInit): Promise<T> {
  const headers = {
    "Content-Type": "application/json"
  }

  const httpResponse = await fetch(backend + input, {
    headers: headers,
    ...init
  })

  if (!httpResponse.ok) {
    const errorBody: ErrorServer = await httpResponse.json();
    throw Error(errorBody.message);
  }

  const body: T = await httpResponse.json();

  return body;
}

export async function fetchApiAuth<T>(input: string, token: string, init?: RequestInit): Promise<T> {
  const headers = {
    "Content-Type": "application/json",
    "Authorization": 'sprt_token ' + token
  }

  const httpResponse = await fetch(backend + input, {
    headers: token ? headers : {},
    ...init
  })

  if (!httpResponse.ok) {
    const errorBody: ErrorServer = await httpResponse.json();
    throw Error(errorBody.message);
  }

  const body: T = await httpResponse.json();

  return body;
}