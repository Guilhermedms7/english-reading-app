import { Link } from "react-router-dom";
import { ptBR } from "../i18n/pt-BR";

export default function NotFoundPage() {
  return (
    <main id="main-content" tabIndex={-1}>
      <p>{ptBR.notFound}</p>
      <Link to="/">{ptBR.appTitle}</Link>
    </main>
  );
}
