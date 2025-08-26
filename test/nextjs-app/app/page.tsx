import { Chat } from "@/components/chat";

export default function Page() {
  return (
    <div className="flex flex-col items-center justify-center w-full relative">
      {/* Floating background effects (optional) */}
      {/* <div className="absolute inset-0 background-dots"></div> */}

      {/* Header */}
      <div className="text-center mb-8 z-10 relative">
        <div className="flex justify-center mb-4">
          <img
            src="https://www.google.com/url?sa=i&url=https%3A%2F%2Fwww.freepik.com%2Fvectors%2Fai-chat&psig=AOvVaw1HjHuBw_4vN6BBn1_1rHPf&ust=1756284008789000&source=images&cd=vfe&opi=89978449&ved=0CBUQjRxqFwoTCOCZkPiJqI8DFQAAAAAdAAAAABAM" // Replace with your avatar
            alt="AI Avatar"
            className="w-16 h-16 rounded-full shadow-lg animate-float"
          />
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold text-white mb-2 drop-shadow-lg">
          My AI Assistant
        </h1>
        <p className="text-lg md:text-xl text-white/80">
          Ask questions and get instant answers from your AI assistant
        </p>
      </div>

      {/* Chat */}
      <Chat />
    </div>
  );
}
