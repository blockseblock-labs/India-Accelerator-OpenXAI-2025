export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-purple-700 to-blue-800 flex items-center justify-center">
      <div className="text-center text-white p-6 rounded-lg shadow-lg backdrop-blur-md">
        <h1 className="text-6xl font-bold mb-4 animate-pulse">🎮 Game Jam Template</h1>
        <p className="text-xl mb-6">Ready to build your next amazing game!</p>
        <div className="bg-black/30 p-8 rounded-lg backdrop-blur-sm border-2 border-white/40 shadow-lg">
          <canvas 
            id="gameCanvas" 
            width="400" 
            height="300" 
            className="border-2 border-white/30 rounded-lg shadow-md"
          >
            Your browser does not support the canvas element.
          </canvas>
          <p className="mt-4 text-sm opacity-80">Game canvas ready for your creativity!</p>
        </div>
        <div className="mt-8 space-x-4">
          <button className="bg-green-600 hover:bg-green-700 px-6 py-3 rounded-lg font-semibold transition-colors shadow-md">
            Start Game
          </button>
          <button className="bg-red-600 hover:bg-red-700 px-6 py-3 rounded-lg font-semibold transition-colors shadow-md">
            Reset
          </button>
        </div>
        <footer className="mt-6 text-sm opacity-70">
          <p>Press "Start Game" to begin your adventure!</p>
        </footer>
      </div>
    </main>
  )
}
