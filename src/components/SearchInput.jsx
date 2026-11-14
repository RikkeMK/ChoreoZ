import { IoSearch } from "react-icons/io5";

export default function SearchInput({ value, onChange, placeholder }) {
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
        className="w-full bg-dark2 border border-dark3 rounded-sm pl-14 pr-4 py-4 text-lg"
      />
    </div>
  );
}
