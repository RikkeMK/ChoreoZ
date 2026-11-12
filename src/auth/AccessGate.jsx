import { useState, useEffect } from "react";

export default function AccessGate({ children, onUnlock }) {
  const [hasTeamAccess, setHasTeamAccess] = useState(false);
  const [teamCodeInput, setTeamCodeInput] = useState("");
  const [codeError, setCodeError] = useState("");

  // Henter holdkoden fra .env.local
  const CORRECT_TEAM_CODE = import.meta.env.VITE_TEAM_CODE;

  //   useEffect(() => {
  //     const savedAccess = localStorage.getItem("choreoz_team_access");
  //     if (savedAccess === "true") {
  //       setHasTeamAccess(true);
  //     }
  //   }, []);

  const handleVerify = (e) => {
    e.preventDefault();
    if (teamCodeInput === CORRECT_TEAM_CODE) {
      localStorage.setItem("choreoz_team_access", "true");
      setHasTeamAccess(true);
      setCodeError("");

      if (onUnlock) onUnlock();
    } else {
      setCodeError("Forkert holdkode. Spørg din instruktør!");
    }
  };

  if (!hasTeamAccess) {
    return (
      <div>
        <div>
          <h2>ChoreoZ 💃🕺</h2>
          <p>Indtast holdkoden for at få adgang til holdets videoarkiv.</p>
          <form onSubmit={handleVerify}>
            <input
              type="password"
              placeholder="Holdkode"
              value={teamCodeInput}
              onChange={(e) => setTeamCodeInput(e.target.value)}
            />
            <button type="submit">Lås op</button>
          </form>
          {codeError && <p>{codeError}</p>}
        </div>
      </div>
    );
  }

  return children;
}
