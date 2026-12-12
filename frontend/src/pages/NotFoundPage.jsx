import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="simple-page">
      <h1>Page introuvable</h1>
      <Link to="/login">Retour à la connexion</Link>
    </main>
  );
}