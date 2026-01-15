/**
 * Page Patients
 * Liste des patients du médecin avec possibilité d'ajouter/modifier/supprimer
 */

import { useState, useEffect } from "react";

// URL de l'API backend
const API_URL = "http://localhost:3000";

function Patients({ user }) {
  // États
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // États du formulaire d'ajout
  const [showForm, setShowForm] = useState(false);
  const [nom, setNom] = useState("");
  const [prenom, setPrenom] = useState("");
  const [dateNaissance, setDateNaissance] = useState("");

  // Charger les patients au démarrage
  useEffect(() => {
    fetchPatients();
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
      setLoading(false);
    }
  };

  // Ajouter un patient
  const handleAddPatient = async (e) => {
    e.preventDefault();
    setError("");

    try {
      const response = await fetch(`${API_URL}/patients`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: user.token,
        },
        body: JSON.stringify({ nom, prenom, dateNaissance }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      // Ajouter le patient à la liste
      setPatients([...patients, data.patient]);

      // Réinitialiser le formulaire
      setNom("");
      setPrenom("");
      setDateNaissance("");
      setShowForm(false);
    } catch (err) {
      setError(err.message);
    }
  };

  // Supprimer un patient
  const handleDeletePatient = async (patientId) => {
    if (!window.confirm("Supprimer ce patient ?")) return;

    try {
      const response = await fetch(`${API_URL}/patients/${patientId}`, {
        method: "DELETE",
        headers: { Authorization: user.token },
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.message);
      }

      // Retirer le patient de la liste
      setPatients(patients.filter((p) => p._id !== patientId));
    } catch (err) {
      setError(err.message);
    }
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
        <h2>Mes Patients</h2>
        <button
          className="btn btn-primary"
          onClick={() => setShowForm(!showForm)}
        >
          {showForm ? "Annuler" : "+ Ajouter un patient"}
        </button>
      </div>

      {error && <div className="error">{error}</div>}

      {/* Formulaire d'ajout */}
      {showForm && (
        <form
          onSubmit={handleAddPatient}
          className="card"
          style={{ marginBottom: "20px" }}
        >
          <h3 style={{ marginBottom: "15px" }}>Nouveau patient</h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr 1fr",
              gap: "15px",
            }}
          >
            <div className="form-group">
              <label>Nom</label>
              <input
                type="text"
                value={nom}
                onChange={(e) => setNom(e.target.value)}
                required
                placeholder="Nom"
              />
            </div>
            <div className="form-group">
              <label>Prénom</label>
              <input
                type="text"
                value={prenom}
                onChange={(e) => setPrenom(e.target.value)}
                required
                placeholder="Prénom"
              />
            </div>
            <div className="form-group">
              <label>Date de naissance</label>
              <input
                type="date"
                value={dateNaissance}
                onChange={(e) => setDateNaissance(e.target.value)}
                max={new Date().toISOString().split("T")[0]}
              />
            </div>
          </div>
          <button type="submit" className="btn btn-primary">
            Ajouter
          </button>
        </form>
      )}

      {/* Liste des patients */}
      <div className="patients-list">
        {patients.length === 0 ? (
          <div className="card">Aucun patient pour le moment.</div>
        ) : (
          patients.map((patient) => (
            <div key={patient._id} className="card patient-card">
              <div className="patient-info">
                <h3>
                  {patient.prenom} {patient.nom}
                </h3>
                {patient.dateNaissance && (
                  <p style={{ color: "#666" }}>
                    Né(e) le{" "}
                    {new Date(patient.dateNaissance).toLocaleDateString(
                      "fr-FR"
                    )}
                  </p>
                )}
              </div>
              <div className="patient-actions">
                <button
                  className="btn btn-danger"
                  onClick={() => handleDeletePatient(patient._id)}
                >
                  Supprimer
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default Patients;
