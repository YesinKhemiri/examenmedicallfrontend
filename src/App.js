/**
 * App.js - Point d'entrée de l'application
 * Définit les routes et la navigation
 */

import { Routes, Route, Navigate } from "react-router-dom";
import { useState, useEffect } from "react";

// Pages
import Landing from "./pages/Landing";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Patients from "./pages/Patients";
import Transcriptions from "./pages/Transcriptions";
import NewTranscription from "./pages/NewTranscription";
import TranscriptionDetail from "./pages/TranscriptionDetail";

// Composants
import Header from "./components/Header";

function App() {
  // État pour stocker l'utilisateur connecté
  const [user, setUser] = useState(null);

  // Charger l'utilisateur depuis le localStorage au démarrage
  useEffect(() => {
    const savedUser = localStorage.getItem("user");
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    }
  }, []);

  // Fonction de connexion
  const handleLogin = (userData) => {
    setUser(userData);
    localStorage.setItem("user", JSON.stringify(userData));
  };

  // Fonction de déconnexion
  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem("user");
  };

  return (
    <div>
      {/* Afficher le header seulement si connecté */}
      {user && <Header user={user} onLogout={handleLogout} />}

      <Routes>
        {/* Page vitrine (accueil) */}
        <Route
          path="/"
          element={user ? <Navigate to="/patients" /> : <Landing />}
        />

        {/* Routes publiques */}
        <Route
          path="/login"
          element={
            user ? <Navigate to="/patients" /> : <Login onLogin={handleLogin} />
          }
        />
        <Route
          path="/register"
          element={
            user ? (
              <Navigate to="/patients" />
            ) : (
              <Register onLogin={handleLogin} />
            )
          }
        />

        {/* Routes protégées */}
        <Route
          path="/patients"
          element={user ? <Patients user={user} /> : <Navigate to="/" />}
        />
        <Route
          path="/transcriptions"
          element={user ? <Transcriptions user={user} /> : <Navigate to="/" />}
        />
        <Route
          path="/transcriptions/new"
          element={
            user ? <NewTranscription user={user} /> : <Navigate to="/" />
          }
        />
        <Route
          path="/transcriptions/:id"
          element={
            user ? <TranscriptionDetail user={user} /> : <Navigate to="/" />
          }
        />

        {/* Redirection par défaut */}
        <Route path="*" element={<Navigate to={user ? "/patients" : "/"} />} />
      </Routes>
    </div>
  );
}

export default App;
