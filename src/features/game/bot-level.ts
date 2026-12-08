/** Wire ids stay easy/normal/shark; UI always shows Easy / Normal / Hard. */
export const BOT_LEVEL_LABEL = {
    easy: "Easy",
    normal: "Normal",
    shark: "Hard",
} as const;

export type BotLevelId = keyof typeof BOT_LEVEL_LABEL;

export function botLevelLabel(level: string | null | undefined): string {
    if (!level) return "Bot";
    return BOT_LEVEL_LABEL[level as BotLevelId] ?? level[0]!.toUpperCase() + level.slice(1);
}
