// src/pages/HomePage.jsx
import Header from "../components/Header";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-dark1 text-light flex flex-col">
      {/* Almindelig header til forsiden */}
      <Header showLogo={true} />

      {/* Hovedindhold */}
      <main className="flex-1 p-4 flex flex-col gap-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold">Holdets Videoarkiv</h1>
        </div>

        {/* Her kommer dine videokort eller gitter senere */}
        <div className="bg-dark2 border border-dark3 rounded-xl p-6 text-center text-gray">
          Ingen videoer endnu. Holdet glæder sig til at uploade!
        </div>
      </main>
    </div>
  );
}
