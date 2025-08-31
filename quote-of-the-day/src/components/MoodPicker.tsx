"use client";

import { Button } from "@/components/ui/button";

const MOODS = [
  { key: "motivational", label: "💪 Motivated" },
  { key: "stressed", label: "😵‍💫 Stressed" },
  { key: "sad", label: "😔 Sad" },
  { key: "happy", label: "😊 Happy" },
  { key: "contemplative", label: "🧘 Reflective" },
  { key: "creative", label: "🎨 Creative" },
];

export function MoodPicker({
  value,
  onChange,
}: {
  value: string | null;
  onChange: (mood: string) => void;
}) {
  return (
    <div className="flex flex-wrap justify-center gap-2">
      {MOODS.map((m) => (
        <Button
          key={m.key}
          variant={value === m.key ? "default" : "outline"}
          className="rounded-full"
          onClick={() => onChange(m.key)}
        >
          {m.label}
        </Button>
      ))}
    </div>
  );
}
