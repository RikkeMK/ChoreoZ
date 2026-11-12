import { FaArrowLeft } from "react-icons/fa6";
import logo from "../assets/logo.svg";

export default function Header({ showLogo = false, title, onBack }) {
  return (
    <header className="pt-5">
      {/* Hvis der er en tilbage-knap eller titel på en underside */}
      {onBack ? (
        <button onClick={onBack}>
          <FaArrowLeft />
        </button>
      ) : (
        <div />
      )}

      {/* Logoet vises kun, hvis showLogo prop er sat til true */}
      {showLogo && (
        <div className="flex items-center justify-center">
          <img src={logo} alt="ChoreoZ Logo" className="w-22.5 h-auto" />
        </div>
      )}

      {/* Titel hvis det er en underside, ellers tom plads */}
      {title ? <h1>{title}</h1> : <div />}
    </header>
  );
}
