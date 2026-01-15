/**
 * Page Transcriptions
 * Liste des transcriptions du médecin groupées par patient
 */

import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";

// URL de l'API backend
const API_URL = "http://localhost:3000";

function Transcriptions({ user }) {
  // États
  const [transcriptions, setTranscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [expandedPatients, setExpandedPatients] = useState({});
  const navigate = useNavigate();

  // Charger les transcriptions au démarrage
  useEffect(() => {
    fetchTranscriptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Récupérer la liste des transcriptions
  const fetchTranscriptions = async () => {
    try {
      const response = await fetch(`${API_URL}/transcriptions`, {
        headers: { Authorization: user.token },
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setTranscriptions(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  // Fonction pour grouper les transcriptions par patient
  const getTranscriptionsByPatient = () => {
    const grouped = {};
    transcriptions.forEach((transcription) => {
      const patientId = transcription.patient?._id || "unknown";
      const patientName = transcription.patient
        ? `${transcription.patient.prenom} ${transcription.patient.nom}`
        : "Patient inconnu";

      if (!grouped[patientId]) {
        grouped[patientId] = {
          patientId,
          patientName,
          patient: transcription.patient,
          transcriptions: [],
        };
      }
      grouped[patientId].transcriptions.push(transcription);
    });

    // Trier les transcriptions de chaque patient par date (plus récente en premier)
    Object.values(grouped).forEach((group) => {
      group.transcriptions.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
    });

    // Retourner un tableau trié par nom de patient
    return Object.values(grouped).sort((a, b) =>
      a.patientName.localeCompare(b.patientName)
    );
  };

  const transcriptionsByPatient = getTranscriptionsByPatient();

  // Toggle l'affichage des transcriptions d'un patient
  const togglePatient = (patientId) => {
    setExpandedPatients((prev) => ({
      ...prev,
      [patientId]: !prev[patientId],
    }));
  };

  if (loading) return <div className="loading">Chargement...</div>;

  return (
    <div className="container">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "20px",
        }}
      >
        <h2>Mes Transcriptions</h2>
        <Link to="/transcriptions/new" className="btn btn-primary">
          + Nouvelle transcription
        </Link>
      </div>

      {error && <div className="error">{error}</div>}

      {/* Liste des transcriptions groupées par patient */}
      <div>
        {transcriptionsByPatient.length === 0 ? (
          <div className="card">Aucune transcription pour le moment.</div>
        ) : (
          transcriptionsByPatient.map((group) => (
            <div
              key={group.patientId}
              className="card"
              style={{ marginBottom: "15px" }}
            >
              {/* En-tête du patient (cliquable) */}
              <div
                onClick={() => togglePatient(group.patientId)}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  cursor: "pointer",
                  padding: "5px 0",
                }}
              >
                <div
                  style={{ display: "flex", alignItems: "center", gap: "10px" }}
                >
                  <span
                    style={{
                      transform: expandedPatients[group.patientId]
                        ? "rotate(90deg)"
                        : "rotate(0deg)",
                      transition: "transform 0.2s",
                      display: "inline-block",
                    }}
                  >
                    ▶
                  </span>
                  <h3 style={{ margin: 0 }}>{group.patientName}</h3>
                </div>
                <span
                  style={{
                    background: "#4a90d9",
                    color: "white",
                    borderRadius: "12px",
                    padding: "2px 10px",
                    fontSize: "14px",
                  }}
                >
                  {group.transcriptions.length} consultation
                  {group.transcriptions.length > 1 ? "s" : ""}
                </span>
              </div>

              {/* Liste des transcriptions du patient */}
              {expandedPatients[group.patientId] && (
                <div style={{ marginTop: "15px", paddingLeft: "20px" }}>
                  {group.transcriptions.map((transcription) => (
                    <div
                      key={transcription._id}
                      className="transcription-card"
                      onClick={() =>
                        navigate(`/transcriptions/${transcription._id}`)
                      }
                      style={{
                        padding: "12px",
                        marginBottom: "10px",
                        borderLeft: "3px solid #4a90d9",
                        background: "#f8f9fa",
                        borderRadius: "0 8px 8px 0",
                        cursor: "pointer",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <p
                          style={{ color: "#666", fontSize: "14px", margin: 0 }}
                        >
                          {new Date(transcription.createdAt).toLocaleDateString(
                            "fr-FR",
                            {
                              day: "numeric",
                              month: "long",
                              year: "numeric",
                              hour: "2-digit",
                              minute: "2-digit",
                            }
                          )}
                        </p>
                        <span style={{ color: "#4a90d9", fontSize: "14px" }}>
                          Voir →
                        </span>
                      </div>
                      {transcription.texte && (
                        <p
                          style={{
                            marginTop: "8px",
                            color: "#666",
                            fontSize: "13px",
                            margin: "8px 0 0 0",
                          }}
                        >
                          {transcription.texte.substring(0, 100)}...
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Transcriptions;
