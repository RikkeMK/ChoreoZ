import { useMemo } from "react";
import { tempoOptions, zumbaGenreOptions } from "../constants/zumbaData";

export default function FilterPills({
  videos = [],
  selectedGenre = [],
  setSelectedGenre,
  selectedTempo = [],
  setSelectedTempo,
}) {
  const popularTags = useMemo(() => {
    const allOptions = [
      ...zumbaGenreOptions.map((option) => ({ ...option, type: "genre" })),
      ...tempoOptions.map((option) => ({ ...option, type: "tempo" })),
    ];

    const viewCounts = {};
    videos.forEach((v) => {
      const g = (v.genre || "").toLowerCase();
      const t = (v.tempo || "").toLowerCase();
      const views = Number(v.views) || 0;

      if (g) viewCounts[g] = (viewCounts[g] || 0) + views;
      if (t) viewCounts[t] = (viewCounts[t] || 0) + views;
    });

    const scoredOptions = allOptions.map((option) => ({
      ...option,
      count: viewCounts[option.value.toLowerCase()] || 0,
    }));

    scoredOptions.sort((a, b) => b.count - a.count);

    return scoredOptions.slice(0, 8);
  }, [videos]);

  const handleToggle = (tag) => {
    if (tag.type === "genre") {
      setSelectedGenre((prev) =>
        prev.includes(tag.value)
          ? prev.filter((g) => g !== tag.value)
          : [...prev, tag.value],
      );
    } else if (tag.type === "tempo") {
      setSelectedTempo((prev) =>
        prev.includes(tag.value)
          ? prev.filter((t) => t !== tag.value)
          : [...prev, tag.value],
      );
    }
  };

  return (
    <div className="flex gap-1.5 overflow-x-auto scrollbar-none">
      {popularTags.map((tag) => {
        const isActive =
          tag.type === "genre"
            ? selectedGenre.includes(tag.value)
            : selectedTempo.includes(tag.value);

        return (
          <button
            key={`${tag.type}-${tag.value}`}
            type="button"
            onClick={() => handleToggle(tag)}
            className={`px-3.5 py-1.5 rounded-full text-md font-semibold whitespace-nowrap transition cursor-pointer border ${
              isActive
                ? "bg-green text-dark1 border-green"
                : "bg-dark2 text-light border-dark3 hover:bg-dark3"
            }`}
          >
            {tag.label}
          </button>
        );
      })}
    </div>
  );
}
