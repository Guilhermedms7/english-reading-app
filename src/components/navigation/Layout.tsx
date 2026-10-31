import { Link, Outlet } from "react-router-dom";
import { ptBR } from "../../i18n/pt-BR";
import styles from "./Layout.module.css";

export default function Layout() {
  return (
    <>
      <a className={styles.skipLink} href="#main-content">
        {ptBR.skipToContent}
      </a>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <Link className={styles.brand} to="/">
            <img className={styles.brandIcon} src="/reading-icon.svg" alt="" />
            {ptBR.appTitle}
          </Link>
        </div>
      </header>
      <div className={styles.content}>
        <Outlet />
      </div>
    </>
  );
}
