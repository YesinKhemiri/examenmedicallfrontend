/**
 * Composant Header
 * Barre de navigation affichée quand l'utilisateur est connecté
 */

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

// URL de l'API backend
const API_URL = "http://localhost:3000";

function Header({ user, onLogout }) {
  const [showMenu, setShowMenu] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const navigate = useNavigate();

  // Déconnexion avec redirection vers l'accueil
  const handleLogout = () => {
    onLogout();
  };

  // Supprimer le compte utilisateur
  const handleDeleteAccount = async () => {
    if (
      !window.confirm(
        "⚠️ ATTENTION: Supprimer votre compte supprimera définitivement :\n\n- Tous vos patients\n- Toutes vos transcriptions\n- Tous vos fichiers audio\n\nCette action est IRRÉVERSIBLE. Continuer ?"
      )
    ) {
      return;
    }

    // Double confirmation
    if (
      !window.confirm(
        "Êtes-vous vraiment sûr ? Cette action ne peut pas être annulée."
      )
    ) {
      return;
    }

    setDeleting(true);
    try {
      const response = await fetch(`${API_URL}/users/delete-account`, {
        method: "DELETE",
        headers: { Authorization: user.token },
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message);
      }

      // Déconnecter l'utilisateur et rediriger vers l'accueil
      onLogout();
      navigate("/");
    } catch (err) {
      alert("Erreur: " + err.message);
      setDeleting(false);
    }
  };
  return (
    <header className="header">
      <div className="header-content">
        <h1>Medicall</h1>
        <nav>
          <Link to="/patients">Patients</Link>
          <Link to="/transcriptions">Transcriptions</Link>
          {/* Menu utilisateur */}
          <div style={{ position: "relative", marginLeft: "20px" }}>
            <button
              onClick={() => setShowMenu(!showMenu)}
              style={{
                background: "transparent",
                border: "1px solid white",
                color: "white",
                padding: "5px 15px",
                borderRadius: "5px",
                cursor: "pointer",
              }}
            >
              {user.nom} ▼
            </button>

            {/* Menu déroulant */}
            {showMenu && (
              <div
                style={{
                  position: "absolute",
                  right: 0,
                  top: "100%",
                  marginTop: "5px",
                  background: "white",
                  borderRadius: "5px",
                  boxShadow: "0 2px 10px rgba(0,0,0,0.2)",
                  minWidth: "180px",
                  zIndex: 1000,
                }}
              >
                <button
                  onClick={() => {
                    handleLogout();
                    setShowMenu(false);
                  }}
                  style={{
                    display: "block",
                    width: "100%",
                    padding: "10px 15px",
                    border: "none",
                    background: "none",
                    textAlign: "left",
                    cursor: "pointer",
                    color: "#333",
                  }}
                >
                  🚪 Déconnexion
                </button>
                <hr
                  style={{
                    margin: 0,
                    border: "none",
                    borderTop: "1px solid #eee",
                  }}
                />
                <button
                  onClick={() => {
                    handleDeleteAccount();
                    setShowMenu(false);
                  }}
                  disabled={deleting}
                  style={{
                    display: "block",
                    width: "100%",
                    padding: "10px 15px",
                    border: "none",
                    background: "none",
                    textAlign: "left",
                    cursor: "pointer",
                    color: "#dc3545",
                  }}
                >
                  {deleting ? "Suppression..." : "🗑 Supprimer mon compte"}
                </button>
              </div>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}

export default Header;
