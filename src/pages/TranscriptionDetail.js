/**
 * Page Détail Transcription
 * Affiche la transcription brute et la synthèse médicale
 */

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";

// URL de l'API backend
const API_URL = "http://localhost:3000";

function TranscriptionDetail({ user }) {
  // Récupérer l'ID depuis l'URL
  const { id } = useParams();
  const navigate = useNavigate();

  // États
  const [transcription, setTranscription] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("synthese"); // "synthese" ou "brute"
  const [deleting, setDeleting] = useState(false);

  // Charger la transcription
  useEffect(() => {
    fetchTranscription();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const fetchTranscription = async () => {
    try {
      const response = await fetch(`${API_URL}/transcriptions/${id}`, {
        headers: { Authorization: user.token },
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setTranscription(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Supprimer la transcription
  const handleDelete = async () => {
    if (
      !window.confirm(
        "Supprimer cette transcription ? Cette action est irréversible."
      )
    ) {
      return;
    }

    setDeleting(true);
    try {
      const response = await fetch(`${API_URL}/transcriptions/${id}`, {
        method: "DELETE",
        headers: { Authorization: user.token },
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message);
      }

      // Rediriger vers la liste
      navigate("/transcriptions");
    } catch (err) {
      setError(err.message);
      setDeleting(false);
    }
  };

  if (loading) return <div className="loading">Chargement...</div>;
  if (error)
    return (
      <div className="container">
        <div className="error">{error}</div>
      </div>
    );
  if (!transcription)
    return <div className="container">Transcription non trouvée</div>;

  return (
    <div className="container">
      {/* En-tête */}
      <div style={{ marginBottom: "20px" }}>
        <button
          onClick={() => navigate("/transcriptions")}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            color: "#4a90d9",
          }}
        >
          ← Retour aux transcriptions
        </button>
      </div>

      <div className="card" style={{ marginBottom: "20px" }}>
        <h2>
          {transcription.patient?.prenom} {transcription.patient?.nom}
        </h2>
        <p style={{ color: "#666" }}>
          Consultation du{" "}
          {new Date(transcription.createdAt).toLocaleDateString("fr-FR", {
            day: "numeric",
            month: "long",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>

        {/* Lecteur audio */}
        {transcription.fichierAudio && (
          <div style={{ marginTop: "15px" }}>
            <audio
              controls
              src={transcription.fichierAudio}
              style={{ width: "100%" }}
            >
              Votre navigateur ne supporte pas l'audio.
            </audio>
          </div>
        )}

        {/* Bouton supprimer */}
        <div style={{ marginTop: "15px", textAlign: "right" }}>
          <button
            className="btn btn-danger"
            onClick={handleDelete}
            disabled={deleting}
          >
            {deleting ? "Suppression..." : "🗑 Supprimer cette transcription"}
          </button>
        </div>
      </div>

      {/* Onglets */}
      <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
        <button
          className={`btn ${
            activeTab === "synthese" ? "btn-primary" : "btn-secondary"
          }`}
          onClick={() => setActiveTab("synthese")}
        >
          Synthèse médicale
        </button>
        <button
          className={`btn ${
            activeTab === "brute" ? "btn-primary" : "btn-secondary"
          }`}
          onClick={() => setActiveTab("brute")}
        >
          Transcription brute
        </button>
      </div>

      {/* Contenu selon l'onglet */}
      <div className="card">
        {activeTab === "synthese" ? (
          <div>
            <h3 style={{ marginBottom: "15px" }}>Synthèse médicale</h3>
            {transcription.synthese ? (
              <div className="synthese">{transcription.synthese}</div>
            ) : (
              <p style={{ color: "#666" }}>Aucune synthèse disponible.</p>
            )}
          </div>
        ) : (
          <div>
            <h3 style={{ marginBottom: "15px" }}>Transcription brute</h3>
            {transcription.texte ? (
              <div style={{ whiteSpace: "pre-wrap", lineHeight: "1.8" }}>
                {transcription.texte}
              </div>
            ) : (
              <p style={{ color: "#666" }}>Aucune transcription disponible.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default TranscriptionDetail;
