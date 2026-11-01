import Link from "next/link";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-green-50 flex flex-col items-center justify-center p-6">
      <h1 className="text-4xl font-bold text-green-800 mb-2">Blossom</h1>
      <p className="text-gray-600 mb-10">Learning that feels like play</p>

      <div className="grid gap-4 w-full max-w-sm">
        <Link
          href="/activity/animals-flashcards"
          className="block bg-white rounded-2xl shadow-md p-6 text-center hover:shadow-lg transition border-2 border-green-100"
        >
          <div className="text-3xl mb-2">🐾</div>
          <h2 className="text-xl font-semibold text-green-700">Animals</h2>
          <p className="text-sm text-gray-500 mt-1">Flashcards</p>
        </Link>
      </div>
    </main>
  );
}