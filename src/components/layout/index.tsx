import { Outlet } from "react-router";

import clsx from "clsx";
import styles from './style.module.scss';

export default function Layout() {
  return (
    <main className={clsx(styles.main)}>
      <Outlet />
    </main>
  )
}