import { useState } from "react";
import AccessGate from "./auth/AccessGate";
import AuthModal from "./auth/AuthModal";
import HomePage from "./pages/HomePage";

export default function App() {
  const [openAuthOnStart, setOpenAuthOnStart] = useState(false);

  return (
    <div className="min-h-screen bg-dark1 font-sans text-light">
      <AccessGate onUnlock={() => setOpenAuthOnStart(true)}>
        <div>
          <HomePage />

          <AuthModal initialOpen={openAuthOnStart} />
        </div>
      </AccessGate>
    </div>
  );
}
