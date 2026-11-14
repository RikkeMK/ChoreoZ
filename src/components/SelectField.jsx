import { FaChevronDown } from "react-icons/fa6";

export default function SelectField({
  label,
  value,
  onChange,
  options = [], // Sørger for at options altid er et array, selv hvis det mangler
  placeholder,
}) {
  return (
    <div className="flex flex-col w-full">
      {label && (
        <label className="text-light text-lg font-medium py-2">{label}</label>
      )}

      <div className="relative flex w-full items-center">
        <select
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full bg-dark2 border border-dark3 rounded-sm px-4 py-4 text-lg text-light appearance-none cursor-pointer focus:outline-none focus:border-green"
        >
          {placeholder && (
            <option value="" disabled className="bg-dark2 text-gray">
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              className="bg-dark2 text-light"
            >
              {option.label}
            </option>
          ))}
        </select>

        <span className="absolute right-4 pointer-events-none text-gray">
          <FaChevronDown />
        </span>
      </div>
    </div>
  );
}
