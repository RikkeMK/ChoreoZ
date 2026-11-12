import { useState, useEffect } from "react";
import { supabase } from "../lib/supabaseClient";

export default function AuthModal({ initialOpen = false }) {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSignUp, setIsSignUp] = useState(false);
  const [message, setMessage] = useState("");
  const [isOpen, setIsOpen] = useState(initialOpen);
  const [prevInitialOpen, setPrevInitialOpen] = useState(initialOpen);

  if (initialOpen !== prevInitialOpen) {
    setPrevInitialOpen(initialOpen);
    setIsOpen(initialOpen);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleAuthAction = async (e) => {
    e.preventDefault();
    setMessage("");

    if (isSignUp) {
      // Opret ny bruger
      const { error } = await supabase.auth.signUp({ email, password });
      if (error) {
        setMessage(error.message);
      } else {
        setMessage("Konto oprettet! Tjek evt. din mail for bekræftelse.");
      }
    } else {
      // Log ind
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) {
        setMessage(error.message);
      } else {
        setMessage("Du er logget ind!");
        setIsOpen(false);
      }
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setIsOpen(true);
  };

  // Hvis brugeren er logget ind
  if (user) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "10px",
          fontSize: "14px",
        }}
      >
        <span>
          Logget ind som: <strong>{user.email}</strong>
        </span>
        <button
          onClick={handleLogout}
          style={{
            padding: "6px 12px",
            background: "#ef4444",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Log ud
        </button>
      </div>
    );
  }

  // Hvis brugeren ikke er logget ind (viser KUN overlayet, når isOpen er true)
  return (
    <>
      {isOpen && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              background: "white",
              padding: "30px",
              borderRadius: "10px",
              width: "100%",
              maxWidth: "360px",
              position: "relative",
            }}
          >
            <h3>{isSignUp ? "Opret personlig profil" : "Log ind"}</h3>
            <p
              style={{
                fontSize: "13px",
                color: "#64748b",
                marginBottom: "15px",
              }}
            >
              Opret eller log ind på din profil for at uploade videoer og gemme
              favoritter.
            </p>

            <form
              onSubmit={handleAuthAction}
              style={{ display: "flex", flexDirection: "column", gap: "10px" }}
            >
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  padding: "8px",
                  borderRadius: "4px",
                  border: "1px solid #cbd5e1",
                }}
              />
              <input
                type="password"
                placeholder="Adgangskode"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{
                  padding: "8px",
                  borderRadius: "4px",
                  border: "1px solid #cbd5e1",
                }}
              />
              <button
                type="submit"
                style={{
                  padding: "10px",
                  background: "#2563eb",
                  color: "white",
                  border: "none",
                  borderRadius: "4px",
                  cursor: "pointer",
                }}
              >
                {isSignUp ? "Opret profil" : "Log ind"}
              </button>
            </form>

            <div
              style={{
                marginTop: "15px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
                textAlign: "center",
                fontSize: "13px",
              }}
            >
              <button
                onClick={() => setIsSignUp(!isSignUp)}
                style={{
                  background: "none",
                  border: "none",
                  color: "#2563eb",
                  cursor: "pointer",
                  textDecoration: "underline",
                }}
              >
                {isSignUp
                  ? "Har du allerede en profil? Log ind her"
                  : "Ingen profil endnu? Opret en her"}
              </button>

              {/* Fortsæt som gæst / uden profil */}
              <button
                onClick={() => setIsOpen(false)}
                style={{
                  padding: "8px",
                  background: "transparent",
                  border: "1px solid #cbd5e1",
                  borderRadius: "4px",
                  color: "#64748b",
                  cursor: "pointer",
                }}
              >
                Fortsæt som gæst
              </button>
            </div>

            {message && (
              <p
                style={{
                  fontSize: "13px",
                  color: "#ef4444",
                  marginTop: "10px",
                }}
              >
                {message}
              </p>
            )}

            <button
              onClick={() => setIsOpen(false)}
              style={{
                position: "absolute",
                top: "10px",
                right: "12px",
                background: "none",
                border: "none",
                fontSize: "18px",
                cursor: "pointer",
                color: "#94a3b8",
              }}
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </>
  );
}
