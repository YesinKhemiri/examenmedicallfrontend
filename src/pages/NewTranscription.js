/**
 * Page Nouvelle Transcription
 * Upload d'un fichier audio OU enregistrement live pour un patient
 */

import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

// URL de l'API backend
const API_URL = "http://localhost:3000";

function NewTranscription({ user }) {
  // États généraux
  const [patients, setPatients] = useState([]);
  const [selectedPatient, setSelectedPatient] = useState("");
  const [audioFile, setAudioFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [loadingPatients, setLoadingPatients] = useState(true);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  // États pour l'enregistrement live
  const [isRecording, setIsRecording] = useState(false);
  const [recordingTime, setRecordingTime] = useState(0);
  const [audioMode, setAudioMode] = useState("upload"); // "upload" ou "record"
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const timerRef = useRef(null);

  // Charger les patients au démarrage
  useEffect(() => {
    fetchPatients();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Récupérer la liste des patients
  const fetchPatients = async () => {
    try {
      const response = await fetch(`${API_URL}/patients`, {
        headers: { Authorization: user.token },
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      setPatients(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoadingPatients(false);
    }
  };

  // Gestion du fichier audio (upload)
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAudioFile(file);
    }
  };

  // Formater le temps d'enregistrement (mm:ss)
  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs
      .toString()
      .padStart(2, "0")}`;
  };

  // Démarrer l'enregistrement
  const startRecording = async () => {
    try {
      setError("");
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });

      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          audioChunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = () => {
        // Créer le fichier audio à partir des chunks
        const audioBlob = new Blob(audioChunksRef.current, {
          type: "audio/webm",
        });
        const audioFile = new File([audioBlob], "enregistrement.webm", {
          type: "audio/webm",
        });
        setAudioFile(audioFile);

        // Arrêter le stream
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingTime(0);

      // Timer pour afficher la durée
      timerRef.current = setInterval(() => {
        setRecordingTime((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      setError("Impossible d'accéder au microphone. Vérifiez les permissions.");
    }
  };

  // Arrêter l'enregistrement
  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      clearInterval(timerRef.current);
    }
  };

  // Réinitialiser l'audio
  const resetAudio = () => {
    setAudioFile(null);
    setRecordingTime(0);
  };

  // Soumission du formulaire
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!selectedPatient) {
      setError("Veuillez sélectionner un patient");
      return;
    }

    if (!audioFile) {
      setError("Veuillez sélectionner un fichier audio");
      return;
    }

    setLoading(true);

    try {
      // Créer le FormData pour l'upload
      const formData = new FormData();
      formData.append("audio", audioFile);
      formData.append("patientId", selectedPatient);

      const response = await fetch(`${API_URL}/transcriptions`, {
        method: "POST",
        headers: { Authorization: user.token },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      // Rediriger vers la transcription créée
      navigate(`/transcriptions/${data.transcription._id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loadingPatients) return <div className="loading">Chargement...</div>;

  return (
    <div className="container">
      <h2 style={{ marginBottom: "20px" }}>Nouvelle Transcription</h2>

      {error && <div className="error">{error}</div>}

      {patients.length === 0 ? (
        <div className="card">
          <p>Vous devez d'abord ajouter un patient.</p>
          <button
            className="btn btn-primary"
            onClick={() => navigate("/patients")}
            style={{ marginTop: "10px" }}
          >
            Ajouter un patient
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="card">
          {/* Sélection du patient */}
          <div className="form-group">
            <label>Patient</label>
            <select
              value={selectedPatient}
              onChange={(e) => setSelectedPatient(e.target.value)}
              required
            >
              <option value="">-- Sélectionner un patient --</option>
              {patients.map((patient) => (
                <option key={patient._id} value={patient._id}>
                  {patient.prenom} {patient.nom}
                </option>
              ))}
            </select>
          </div>

          {/* Choix du mode audio */}
          <div className="form-group">
            <label>Source audio</label>
            <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
              <button
                type="button"
                className={`btn ${
                  audioMode === "record" ? "btn-primary" : "btn-secondary"
                }`}
                onClick={() => {
                  setAudioMode("record");
                  resetAudio();
                }}
                disabled={isRecording}
              >
                🎤 Enregistrer
              </button>
              <button
                type="button"
                className={`btn ${
                  audioMode === "upload" ? "btn-primary" : "btn-secondary"
                }`}
                onClick={() => {
                  setAudioMode("upload");
                  resetAudio();
                }}
                disabled={isRecording}
              >
                📁 Uploader un fichier
              </button>
            </div>

            {/* Mode enregistrement */}
            {audioMode === "record" && (
              <div className="upload-zone">
                {!audioFile ? (
                  <div>
                    {isRecording ? (
                      <div>
                        <p
                          style={{
                            fontSize: "24px",
                            marginBottom: "10px",
                            color: "#dc3545",
                          }}
                        >
                          ● REC
                        </p>
                        <p
                          style={{
                            fontSize: "32px",
                            fontWeight: "bold",
                            marginBottom: "15px",
                          }}
                        >
                          {formatTime(recordingTime)}
                        </p>
                        <button
                          type="button"
                          className="btn btn-danger"
                          onClick={stopRecording}
                        >
                          ⏹ Arrêter l'enregistrement
                        </button>
                      </div>
                    ) : (
                      <div>
                        <p style={{ fontSize: "24px", marginBottom: "10px" }}>
                          🎤
                        </p>
                        <button
                          type="button"
                          className="btn btn-primary"
                          onClick={startRecording}
                        >
                          Démarrer l'enregistrement
                        </button>
                        <p
                          style={{
                            color: "#666",
                            fontSize: "14px",
                            marginTop: "10px",
                          }}
                        >
                          Cliquez pour enregistrer depuis votre microphone
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div>
                    <p style={{ fontSize: "24px", marginBottom: "10px" }}>✅</p>
                    <p style={{ fontWeight: "bold" }}>Enregistrement terminé</p>
                    <p style={{ color: "#666", fontSize: "14px" }}>
                      Durée: {formatTime(recordingTime)} -{" "}
                      {(audioFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={resetAudio}
                      style={{ marginTop: "10px" }}
                    >
                      Recommencer
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Mode upload */}
            {audioMode === "upload" && (
              <div className="upload-zone">
                <input
                  type="file"
                  accept="audio/*"
                  onChange={handleFileChange}
                  style={{ display: "none" }}
                  id="audio-input"
                />
                <label htmlFor="audio-input" style={{ cursor: "pointer" }}>
                  {audioFile ? (
                    <div>
                      <p style={{ fontSize: "24px", marginBottom: "10px" }}>
                        ✅
                      </p>
                      <p style={{ fontWeight: "bold" }}>{audioFile.name}</p>
                      <p style={{ color: "#666", fontSize: "14px" }}>
                        {(audioFile.size / 1024 / 1024).toFixed(2)} MB
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p style={{ fontSize: "24px", marginBottom: "10px" }}>
                        📁
                      </p>
                      <p>Cliquez pour sélectionner un fichier audio</p>
                      <p style={{ color: "#666", fontSize: "14px" }}>
                        MP3, WAV, M4A, WebM...
                      </p>
                    </div>
                  )}
                </label>
              </div>
            )}
          </div>

          {/* Bouton de soumission */}
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: "100%" }}
          >
            {loading
              ? "Transcription en cours... (peut prendre quelques secondes)"
              : "Transcrire l'audio"}
          </button>
        </form>
      )}
    </div>
  );
}

export default NewTranscription;
