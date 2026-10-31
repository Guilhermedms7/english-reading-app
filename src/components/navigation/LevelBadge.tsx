import type { Level } from "../../content/types";
import { ptBR } from "../../i18n/pt-BR";
import styles from "./LevelBadge.module.css";

type LevelBadgeProps = {
  level: Level;
  completed?: boolean;
};

export default function LevelBadge({
  level,
  completed = false,
}: LevelBadgeProps) {
  const band = level.charAt(0).toLowerCase();
  const className = `${styles.badge} ${styles[`level${band.toUpperCase()}`]} ${completed ? styles.completed : ""}`;

  return (
    <span className={className} aria-label={ptBR.levelLabel(level)}>
      {level}
    </span>
  );
}
