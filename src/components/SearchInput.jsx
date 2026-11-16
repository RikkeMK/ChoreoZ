import { IoClose, IoSearch } from "react-icons/io5";

export default function SearchInput({
  value,
  onChange,
  placeholder,
  hasError = false,
}) {
  return (
    <div className="relative flex w-full items-center">
      <span className="absolute left-3">
        <IoSearch size={30} className="fill-green" />
      </span>

      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`w-full rounded-sm pl-14 pr-4 py-4 text-lg focus:outline-none transition-colors border [&::-webkit-search-cancel-button]:appearance-none ${
          hasError
            ? "bg-red-500/10 border-red-500 ring-2 ring-red-500/30 text-light"
            : "bg-dark2 border-dark3 text-light focus:border-green-500"
        }`}
      />
      {/* Ryd søgning */}
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute right-3 text-gray hover:text-light cursor-pointer transition-colors"
          aria-label="Ryd søgning"
        >
          <IoClose size={24} />
        </button>
      )}
    </div>
  );
}
