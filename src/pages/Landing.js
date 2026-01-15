/**
 * Landing.js - Page vitrine de Medicall
 * Présente l'application aux visiteurs non connectés
 */

import { Link } from "react-router-dom";
import "../styles/Landing.css";

function Landing() {
  return (
    <div className="landing">
      {/* Hero Section */}
      <header className="landing-hero">
        <div className="landing-container">
          <h1>Medicall</h1>
          <p className="landing-subtitle">
            L'assistant intelligent pour les consultations médicales
          </p>
          <p className="landing-description">
            Enregistrez vos consultations, obtenez des transcriptions
            automatiques et des synthèses médicales structurées grâce à
            l'intelligence artificielle.
          </p>
          <div className="landing-buttons">
            <Link to="/register" className="btn btn-primary btn-large">
              Commencer gratuitement
            </Link>
            <Link to="/login" className="btn btn-outline btn-large">
              Se connecter
            </Link>
          </div>
        </div>
      </header>

      {/* Features Section */}
      <section className="landing-features">
        <div className="landing-container">
          <h2>Comment ça marche ?</h2>
          <div className="features-grid">
            {/* Feature 1 */}
            <div className="feature-card">
              <div className="feature-icon">🎙️</div>
              <h3>1. Enregistrez</h3>
              <p>
                Uploadez l'enregistrement audio de votre consultation
                pédiatrique directement depuis votre appareil.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="feature-card">
              <div className="feature-icon">📝</div>
              <h3>2. Transcription</h3>
              <p>
                Notre IA transcrit automatiquement l'audio en texte grâce à la
                technologie Whisper d'OpenAI.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="feature-card">
              <div className="feature-icon">🏥</div>
              <h3>3. Synthèse médicale</h3>
              <p>
                GPT analyse la transcription et génère une synthèse médicale
                structurée pour le dossier patient.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="landing-benefits">
        <div className="landing-container">
          <h2>Pourquoi Medicall ?</h2>
          <ul className="benefits-list">
            <li>✓ Gain de temps sur la rédaction des comptes-rendus</li>
            <li>✓ Transcriptions précises et fiables</li>
            <li>✓ Synthèses médicales structurées</li>
            <li>✓ Gestion simplifiée des patients</li>
            <li>✓ Données sécurisées et confidentielles</li>
          </ul>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="landing-container">
          <p>© 2026 Medicall - Tous droits réservés</p>
        </div>
      </footer>
    </div>
  );
}

export default Landing;
