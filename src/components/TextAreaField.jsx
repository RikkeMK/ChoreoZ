export default function TextAreaField({
  label,
  value,
  onChange,
  placeholder = "Skriv her...",
  rows = 3,
  optional = true,
}) {
  return (
    <div className="flex flex-col w-full">
      {label && (
        <div className="flex items-center justify-between pb-2">
          <label className="text-light text-lg font-medium">{label}</label>
          {optional && (
            <span className="text-sm text-gray font-normal">(Valgfri)</span>
          )}
        </div>
      )}

      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-dark2 border border-dark3 rounded-sm px-4 py-4 text-lg text-light placeholder:text-gray focus:outline-none focus:border-green resize-none"
      />
    </div>
  );
}
