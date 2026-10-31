import { ptBR } from "../../i18n/pt-BR";
import WordChip from "./WordChip";
import styles from "./WordBank.module.css";

type WordBankProps = {
  words: string[];
  usedWords: ReadonlySet<string>;
};

export default function WordBank({ words, usedWords }: WordBankProps) {
  return (
    <section className={styles.bank} aria-labelledby="word-bank-heading">
      <h2 id="word-bank-heading">{ptBR.wordBankHeading}</h2>
      <ul className={styles.words}>
        {words.map((word) => (
          <li key={word}>
            <WordChip word={word} used={usedWords.has(word)} />
          </li>
        ))}
      </ul>
    </section>
  );
}
