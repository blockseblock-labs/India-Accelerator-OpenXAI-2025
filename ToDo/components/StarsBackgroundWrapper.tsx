"use client";

import dynamic from "next/dynamic";

// Dynamically import StarsBackground ONLY on the client
const StarsBackground = dynamic(() => import("./StarsBackground"), {
  ssr: false,
});

export default function StarsBackgroundWrapper() {
  return <StarsBackground />;
}
