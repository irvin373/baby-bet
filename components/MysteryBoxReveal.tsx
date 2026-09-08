"use client";

import { useState } from "react";
import confetti from "canvas-confetti";

const GENDER_LABEL = "NIÑA";
const BABY_NAME = "Daziel";

function fireConfetti() {
  const colors = ["#ec4899", "#f9a8d4", "#fbcfe8", "#ffffff"];
  confetti({
    particleCount: 120,
    spread: 90,
    origin: { y: 0.6 },
    colors,
  });
  confetti({
    particleCount: 60,
    angle: 60,
    spread: 70,
    origin: { x: 0, y: 0.6 },
    colors,
  });
  confetti({
    particleCount: 60,
    angle: 120,
    spread: 70,
    origin: { x: 1, y: 0.6 },
    colors,
  });
}

export function MysteryBoxReveal() {
  const [opened, setOpened] = useState(false);

  if (!opened) {
    return (
      <button
        type="button"
        onClick={() => {
          setOpened(true);
          fireConfetti();
        }}
        className="mystery-box-stage mx-auto flex max-w-sm flex-col items-center justify-center gap-4 rounded-lg border border-black/10 bg-white p-10 text-center shadow-sm"
      >
        <span className="mystery-box-shake text-8xl">📦</span>
        <p className="font-hand text-lg text-gray-600">
          Toca la caja para revelar…
        </p>
      </button>
    );
  }

  return (
    <div className="mystery-box-reveal mx-auto flex max-w-sm flex-col items-center justify-center gap-3 rounded-lg border border-black/10 bg-pink-50 p-10 text-center shadow-sm">
      <span className="text-7xl">🎀</span>
      <p className="font-hand text-xl text-gray-600">¡Es una…</p>
      <p className="font-hand text-4xl text-pink-500">{GENDER_LABEL}!</p>
      <div className="mt-2 border-t border-dashed border-gray-400 pt-3">
        <p className="font-hand text-lg text-gray-600">Su nombre será</p>
        <p className="font-hand text-3xl text-pink-500">{BABY_NAME}</p>
      </div>
    </div>
  );
}
