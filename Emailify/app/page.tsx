import EmailForm from "../components/EmailForm";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-8 bg-gray-950 text-gray-200">
      <div className="text-center mb-10 animate-fade-in-down">
        <h1 className="text-5xl font-extrabold text-blue-400 mb-4 drop-shadow-lg font-serif font-size-7xl">
          EMAILIFY ✨
        </h1>
        <p className="text-xl text-gray-400">
          By- Monika Khalate 
        </p>
        <p className="text-xl text-gray-600">
          Craft professional emails instantly 
        </p>
      </div>
      <div className="w-full max-w-2xl bg-green-200-900 rounded-3xl shadow-2xl p-8 transform hover:scale-105 transition-transform duration-300 ease-in-out animate-fade-in">
        <EmailForm />
      </div>
      
    </main>
  );
}