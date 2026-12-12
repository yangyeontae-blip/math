// scripts/bake-pixelfx-vfx.mjs가 만든 표예요. 손으로 고치지 말고 다시 구워요.
// 그림 원본: pixelfx (https://github.com/patch-gg/pixelfx), MIT License,
// Copyright (c) 2026 Patch, Copyright (c) 2026 Hugo Duprez. 베리숲 색으로 다시 칠하고 2배 뭉툭하게 줄였어요.
export type PixelSheet = { file: string; source: string; fps: number; frames: number; columns: number; rows: number; frame: [number, number]; pivot: [number, number] };
export const PIXEL_SHEETS = {
  "hitPop": {
    "file": "hit-pop.png",
    "source": "impacts/hit-spark",
    "fps": 24,
    "frames": 11,
    "columns": 3,
    "rows": 4,
    "frame": [
      58,
      36
    ],
    "pivot": [
      14,
      19
    ]
  },
  "critBurst": {
    "file": "crit-burst.png",
    "source": "impacts/crit-hit",
    "fps": 20,
    "frames": 15,
    "columns": 4,
    "rows": 4,
    "frame": [
      83,
      60
    ],
    "pivot": [
      34,
      32
    ]
  },
  "defeatSparkle": {
    "file": "defeat-sparkle.png",
    "source": "pickups/collect-burst",
    "fps": 20,
    "frames": 21,
    "columns": 5,
    "rows": 5,
    "frame": [
      53,
      47
    ],
    "pivot": [
      28,
      25
    ]
  }
} as const satisfies Record<string, PixelSheet>;
export type PixelBurstKind = keyof typeof PIXEL_SHEETS;
