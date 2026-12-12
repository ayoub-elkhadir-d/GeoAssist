import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";
import { loginUser } from "../services/auth.service";

export default function LoginPage() {
  const navigate = useNavigate();
  const { user, login, loading, setLoading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  if (user) {
    if (user.role === "client") {
      return <Navigate to="/client" replace />;
    }
    if (user.role === "technician") {
      return <Navigate to="/technician" replace />;
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Veuillez saisir votre email et votre mot de passe.");
      return;
    }

    setLoading(true);

    try {
      const response = await loginUser(email.trim(), password);

      if (!response.success) {
        setError(response.error || "Connexion impossible.");
        return;
      }

      login(response.data);

      if (response.data.role === "client") {
        navigate("/client", { replace: true });
      } else if (response.data.role === "technician") {
        navigate("/technician", { replace: true });
      } else {
        setError("Votre rôle ne permet pas d'accéder à l'application.");
      }
    } catch (requestError) {
      const message =
        requestError.response &&
        requestError.response.data &&
        requestError.response.data.error;
      setError(message || "Impossible de contacter le serveur.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <section className="login-card" aria-labelledby="login-title">
        <div className="login-brand">
          <span className="brand-mark">G</span>
          <div>
            <strong>GeoAssist</strong>
            <span>Interventions techniques</span>
          </div>
        </div>

        <h1 id="login-title">Connexion</h1>
        <p className="login-subtitle">
          Accédez à votre espace client ou technicien.
        </p>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit}>
          <label htmlFor="email">Adresse email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            disabled={loading}
          />

          <label htmlFor="password">Mot de passe</label>
          <input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={loading}
          />

          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? "Connexion..." : "Se connecter"}
          </button>
        </form>
      </section>
    </main>
  );
}