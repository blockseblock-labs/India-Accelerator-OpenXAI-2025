// FloatingBackground.tsx
export default function FloatingBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden">
      <div className="absolute bg-pink-200 rounded-full w-72 h-72 top-10 left-20 animate-pulse opacity-30"></div>
      <div className="absolute bg-indigo-200 rounded-full w-96 h-96 bottom-20 right-10 animate-pulse opacity-20"></div>
    </div>
  );
}
