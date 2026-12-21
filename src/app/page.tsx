"use client";

import { useState } from "react";
import GameMenu from "@/components/game/game-menu";
import VisualNovel from "@/components/game/visual-novel";

export default function Home() {
  const [isPlaying, setIsPlaying] = useState(false);

  if (isPlaying) {
    return <VisualNovel onExit={() => setIsPlaying(false)} />;
  }

  return <GameMenu onStartGame={() => setIsPlaying(true)} />;
}
