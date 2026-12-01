import { MdDownload } from "react-icons/md";
import { useInstallPrompt } from "../hooks/useInstallPrompt";

export default function InstallAppButton() {
  const { canInstall, showIosGuide, closeIosGuide, triggerInstall } =
    useInstallPrompt();

  if (!canInstall) return null;

  return (
    <div className="relative inline-flex flex-col items-center">
      <button
        type="button"
        onClick={triggerInstall}
        aria-label="Installer app"
        className="flex flex-col items-center gap-1 rounded-lg p-2 text-light hover:text-green transition cursor-pointer"
      >
        <MdDownload size={22} />
        <span className="text-[11px] leading-none text-gray">
          Installer app
        </span>
      </button>

      {showIosGuide && (
        <div className="mt-2 w-64 rounded-lg border border-dark3 bg-dark2 p-3 text-left text-xs text-light shadow-lg z-30">
          <div className="flex items-start justify-between gap-2">
            <p className="leading-relaxed text-gray">
              Tryk på <strong className="text-light">Del</strong>-ikonet i
              Safari og vælg{" "}
              <strong className="text-light">Føj til hjemmeskærm</strong>.
            </p>
            <button
              type="button"
              onClick={closeIosGuide}
              aria-label="Luk vejledning"
              className="text-gray hover:text-light px-1"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
