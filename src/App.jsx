import { useState } from "react";
import AccessGate from "./auth/AccessGate";
import AuthModal from "./auth/AuthModal";

export default function App() {
  const [openAuthOnStart, setOpenAuthOnStart] = useState(false);

  return (
    <AccessGate onUnlock={() => setOpenAuthOnStart(true)}>
      <div>
        <h1>HEJ</h1>
        <AuthModal initialOpen={openAuthOnStart} />
      </div>
    </AccessGate>
  );
}
