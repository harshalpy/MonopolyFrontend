const VIEWS = ["table", "lobby", "results"] as const;

type Param = string | string[] | undefined;

export type PreviewParams = {
    view: (typeof VIEWS)[number];
    players: number;
    myTurn: boolean;
};

const first = (value: Param) => (Array.isArray(value) ? value[0] : value);

export function previewParams(search: Record<string, Param>): PreviewParams {
    const view = VIEWS.find((v) => v === first(search.view)) ?? "table";
    const players = Number(first(search.players) ?? 3);
    return {
        view,
        players: Number.isInteger(players) ? Math.min(5, Math.max(2, players)) : 3,
        myTurn: first(search.myTurn) === "1",
    };
}
