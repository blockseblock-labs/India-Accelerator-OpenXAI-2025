"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

interface Star {
  left: string;
  top: string;
  width: string;
  height: string;
  bg: string;
}

export default function StarsBackground() {
  const [stars, setStars] = useState<Star[]>([]);

  useEffect(() => {
    // Generate 8 random stars once on the client
    const generatedStars: Star[] = Array.from({ length: 8 }, () => ({
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      width: `${50 + Math.random() * 300}px`,
      height: `${50 + Math.random() * 200}px`,
      bg: `rgba(${Math.floor(Math.random() * 255)}, ${Math.floor(
        Math.random() * 255
      )}, ${Math.floor(Math.random() * 255)}, 0.2)`,
    }));
    setStars(generatedStars);
  }, []);

  return (
    <div className="absolute inset-0 pointer-events-none">
      {stars.map((star, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full blur-xl"
          style={{
            left: star.left,
            top: star.top,
            width: star.width,
            height: star.height,
            background: star.bg,
          }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 + Math.random() }}
        />
      ))}
    </div>
  );
}
