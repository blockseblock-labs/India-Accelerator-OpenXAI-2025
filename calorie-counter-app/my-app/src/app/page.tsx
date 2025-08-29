import Link from "next/link";

export default function Home() {
  return (
    <div className="container mx-auto p-6">
      {/* Intro Section */}
      <section className="flex flex-col md:flex-row items-center gap-6 mb-12">
        <div className="md:w-1/2">
          <img
            src="/images/intro.png"
            alt="Healthy Food"
            className="rounded-lg shadow-md w-full h-150 object-cover"
          />
        </div>
        <div className="md:w-1/2">
        <section className="px-4 py-3 bg-white">
          <h2 className="text-4xl font-semibold text-green-600 mb-4">NutriAI</h2>
          <p className="text-lg text-gray-700">
            NutriAI is your ultimate companion for healthy living. Upload a meal image to track calories and nutrients, chat with our AI for personalized recipes and meal plans, or stay updated with the latest health, exercise, and nutrition trends. Start your journey to a healthier you today!
          </p></section>
        </div>
      </section>

      {/* Calorie Counter Section */}
      <section className="flex flex-col md:flex-row-reverse items-center gap-6 mb-12 bg-orange-300 rounded-lg p-6 transform hover:scale-105 transition-transform duration-300">
        <div className="md:w-1/2 flex justify-center">
          <Link href="/calorie">
            <button className="bg-orange-500 text-white px-6 py-3 rounded-full text-lg font-semibold hover:bg-orange-600 transition justify-center">
              Get Your Calories Estimates
            </button>
          </Link>
        </div>
        <div className="md:w-1/2">
          <img
            src="/images/count.png"
            alt="Meal Analysis"
            className="rounded-lg shadow-md w-full h-70 object-cover"
          />
        </div>
      </section>

      {/* Chat Bot Section */}
      <section className="flex flex-col md:flex-row items-center gap-6 mb-12 bg-blue-300 rounded-lg p-6 transform hover:scale-105 transition-transform duration-300">
       
        <div className="md:w-1/2 flex justify-center">
        
          <Link href="/chat">
          
            <button className="bg-blue-500 text-white px-6 py-3 rounded-full text-lg font-semibold hover:bg-blue-600 transition justify-center">
              Chat with AI
            </button>
          </Link>
        </div>
        <div className="md:w-1/2">
          <img
            src="/images/chat.png"
            alt="Healthy Recipes"
            className="rounded-lg shadow-md w-full h-90 object-cover"
          />
        </div>
      </section>

      {/* Trends Section */}
      <section className="flex flex-col md:flex-row-reverse items-center gap-6 mb-12 bg-teal-300 rounded-lg p-6 transform hover:scale-105 transition-transform duration-300">
        <div className="md:w-1/2 flex justify-center">
          <Link href="/trends">
            <button className="bg-teal-500 text-white px-6 py-3 rounded-full text-lg font-semibold hover:bg-teal-600 transition justify-center">
              Explore Trends
            </button>
          </Link>
        </div>
        <div className="md:w-1/2">
          <img
            src="/images/trends.png"
            alt="Health Trends"
            className="rounded-lg shadow-md w-full h-100 object-cover"
          />
        </div>
      </section>
    </div>
  );
}