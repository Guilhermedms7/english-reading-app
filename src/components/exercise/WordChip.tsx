import styles from "./WordChip.module.css";

type WordChipProps = {
  word: string;
  used: boolean;
};

export default function WordChip({ word, used }: WordChipProps) {
  return (
    <span
      className={`${styles.word} ${used ? styles.used : ""}`}
      aria-label={used ? `${word}, usada` : word}
    >
      {word}
    </span>
  );
}
