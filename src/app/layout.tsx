import styles from "../App.module.css";
import type { ReactNode } from "react";
export const metadata = {
  title: "GameHub — Игровой портал",
  description: "Открывайте игры, читайте обзоры и собирайте избранное.",
};
export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body className={styles.body}>{children}</body>
    </html>
  );
}
