

export const fakePromise = () => {
  return new Promise<string | undefined>((resolve) => {
    setTimeout(() => {
      resolve("toto");
    }, 300);
  });
}

export const fakePromiseVoid = () => {
  return new Promise<void>((resolve) => {
    setTimeout(() => {
      resolve();
    }, 300);
  });
}

export const getDateFormated = (d: Date) => {
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}