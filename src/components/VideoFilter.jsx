import { IoClose } from "react-icons/io5";
import SelectField from "./SelectField";
import Button from "./Button";

export default function VideoFilter({
  isOpen,
  onClose,
  genreOptions = [],
  tempoOptions = [],
  selectedGenre = [],
  setSelectedGenre,
  selectedTempo = [],
  setSelectedTempo,
  onReset,
}) {
  if (!isOpen) return null;

  const hasActiveFilters = selectedGenre.length > 0 || selectedTempo.length > 0;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs animate-fadeIn">
      <div onClick={onClose} />

      {/* Modal */}
      <div className="relative w-full max-w-lg bg-dark2 border-t border-dark3 rounded-t-xl p-6 shadow-2xl max-h-[60vh] flex flex-col gap-4 z-10">
        <div className="flex items-center justify-between pb-4">
          <h3 className="text-xl font-semibold text-light">
            Filtrer resultater
          </h3>
          {/* <button
            type="button"
            onClick={onClose}
            aria-label="Luk"
            className="text-gray"
          >
            <IoClose size={32} />
          </button> */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setSelectedGenre([]);
                setSelectedTempo([]);
              }}
              className="text-md text-gray whitespace-nowrap"
            >
              Nulstil filtre
            </button>
          )}
        </div>

        {/* Filtre */}
        <div className="flex flex-col gap-4">
          <SelectField
            label={"Genre"}
            placeholder="Alle genrer"
            value={selectedGenre}
            onChange={setSelectedGenre}
            options={genreOptions}
            multiple={true}
          />

          <SelectField
            label={"Tempo"}
            placeholder="Alle tempoer"
            value={selectedTempo}
            onChange={setSelectedTempo}
            options={tempoOptions}
            multiple={true}
          />
        </div>

        <Button
          type="submit"
          variant="primary"
          onClick={onClose}
          className="mt-2"
        >
          Vis resultater
        </Button>
      </div>
    </div>
  );
}
