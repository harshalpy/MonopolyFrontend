import type { RoomOptions } from "@/schemas/game";

export const roomOptions: RoomOptions = {
    timeLimits: { options: ["10m", "15m", "untilWin"], default: "untilWin" },
    turnTimerSeconds: { options: [30, 60, 90, null], default: 60 },
    responseSeconds: { options: [25, 40], default: 25 },
    playerCounts: { min: 2, max: 5 },
    setsToWin: { options: [2, 3, 4], default: 3 },
    cashToWin: { options: [10, 15, 20], default: 15 },
    botLevels: { options: ["easy", "normal", "shark"], default: "normal" },
    requireReady: true,
    emotes: { options: ["gg", "nice", "oops"], cooldownMs: 3000 },
};
