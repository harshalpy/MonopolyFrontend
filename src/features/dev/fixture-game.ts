import type {
    Intent,
    SeatInfo,
    EngineEvent,
    GamePayload,
    MatchResult,
    PropertySet,
    PublicPlayer,
} from "@/features/game/game-types";

type SeatFixture = {
    name: string;
    image: string | null;
    isBot: boolean;
    handCount: number;
    bank: string[];
    sets: PropertySet[];
};

const set = (district: string, cardIds: string[], storefront: string | null = null) => ({
    id: `set-${district}`,
    district,
    cards: cardIds.map((cardId) => ({ cardId, asDistrict: district })),
    storefront,
    skyscraper: null,
});

const SEATS: SeatFixture[] = [
    {
        name: "Felix Harrington",
        image: null,
        isBot: false,
        handCount: 7,
        bank: ["money-5-a", "money-2-a", "money-1-a"],
        sets: [
            set(
                "crimson-plaza",
                [
                    "prop-crimson-plaza-ruby-boulevard",
                    "prop-crimson-plaza-cardinal-court",
                    "prop-crimson-plaza-scarlet-gate",
                ],
                "action-storefront-a"
            ),
            set("harbor-lane", ["prop-harbor-lane-dockside-walk"]),
        ],
    },
    {
        name: "Ava (bot)",
        image: "/bots/ava.jpg",
        isBot: true,
        handCount: 5,
        bank: ["money-4-a", "money-5-b"],
        sets: [
            set("evergreen-heights", [
                "prop-evergreen-heights-fern-hill",
                "prop-evergreen-heights-cedar-rise",
            ]),
            set("midnight-bay", [
                "prop-midnight-bay-starlight-quay",
                "prop-midnight-bay-sapphire-point",
            ]),
        ],
    },
    {
        name: "Maximilian Featherstonehaugh",
        image: null,
        isBot: false,
        handCount: 4,
        bank: ["rent-citywide-a", "action-veto-a"],
        sets: [
            set("sky-terrace", [
                "prop-sky-terrace-cloudview-avenue",
                "prop-sky-terrace-skylark-street",
            ]),
            set("transit-lines", ["prop-transit-lines-metro-line", "prop-transit-lines-skyrail"]),
        ],
    },
    {
        name: "Rio (bot)",
        image: "/bots/rio.jpg",
        isBot: true,
        handCount: 6,
        bank: ["action-quick-grab-a", "action-collect-dues-a"],
        sets: [
            set("ember-quarter", [
                "prop-ember-quarter-copper-street",
                "prop-ember-quarter-forge-alley",
            ]),
            set("power-water", ["prop-power-water-solar-works"]),
        ],
    },
    {
        name: "Juno Okonkwo-Lindqvist",
        image: null,
        isBot: false,
        handCount: 2,
        bank: [],
        sets: [
            set("blossom-row", ["prop-blossom-row-petal-lane", "wild-spectrum-a"]),
            set("sunbeam-court", ["prop-sunbeam-court-marigold-drive"]),
        ],
    },
];

const YOUR_HAND = [
    "money-3-a",
    "prop-sky-terrace-aurora-way",
    "action-hostile-takeover-a",
    "rent-crimson-plaza-sunbeam-court-a",
    "wild-blossom-row-ember-quarter-a",
    "action-windfall-a",
    "money-10-a",
];

const YOUR_MOVES: Intent[] = [
    ...["money-3-a", "money-10-a", "action-windfall-a", "action-hostile-takeover-a"].map(
        (cardId): Intent => ({ kind: "bank", cardId })
    ),
    { kind: "lay", cardId: "prop-sky-terrace-aurora-way", asDistrict: "sky-terrace" },
    { kind: "lay", cardId: "wild-blossom-row-ember-quarter-a", asDistrict: "blossom-row" },
    { kind: "lay", cardId: "wild-blossom-row-ember-quarter-a", asDistrict: "ember-quarter" },
    { kind: "action", cardId: "action-windfall-a" },
    {
        kind: "action",
        cardId: "action-hostile-takeover-a",
        targetSeat: 1,
        setId: "set-midnight-bay",
    },
    { kind: "rent", cardId: "rent-crimson-plaza-sunbeam-court-a", district: "crimson-plaza" },
    { kind: "endTurn" },
];

export const FIXTURE_LOG: EngineEvent[] = [
    { type: "rent.charged", seat: 1, cardId: "rent-citywide-a", district: "midnight-bay" },
];

const seatInfo = (seat: number, fixture: SeatFixture): SeatInfo => ({
    seat,
    playerId: fixture.isBot ? null : `dev-player-${seat}`,
    name: fixture.name,
    image: fixture.image,
    isBot: fixture.isBot,
    away: false,
    connected: true,
});

const publicPlayer = (seat: number, fixture: SeatFixture): PublicPlayer => ({
    seat,
    playerId: `dev-player-${seat}`,
    isBot: fixture.isBot,
    team: null,
    handCount: fixture.handCount,
    bank: fixture.bank,
    sets: fixture.sets,
});

const seatsFor = (players: number) => SEATS.slice(0, players);

export function fixtureGame(players: number, myTurn: boolean, now: number): GamePayload {
    const seats = seatsFor(players);
    return {
        type: "game.state",
        matchId: "dev-match",
        legal: myTurn ? YOUR_MOVES : [],
        events: [],
        startedAt: now - 7 * 60_000,
        deadlines: { turnEndsAt: now + 45_000, promptEndsAt: null, clockEndsAt: null },
        seats: seats.map((fixture, seat) => seatInfo(seat, fixture)),
        view: {
            matchId: "dev-match",
            seq: 1,
            phase: "playing",
            you: { seat: 0, hand: YOUR_HAND },
            players: seats.map((fixture, seat) => publicPlayer(seat, fixture)),
            deckCount: 42,
            discardTop: "rent-citywide-a",
            turn: { seat: myTurn ? 0 : 1, playsUsed: 1, number: 9, playsLeft: 2 },
            goals: { setsToWin: 3, cashToWin: 15 },
            pending: null,
            prompts: [],
            result: null,
        },
    };
}

export function fixtureResult(players: number, youWon: boolean): MatchResult {
    const winner = youWon ? 0 : 1;
    const order = [
        winner,
        ...seatsFor(players).flatMap((_, seat) => (seat === winner ? [] : [seat])),
    ];
    return {
        winnerSeats: [winner],
        reason: "goal",
        standings: order.map((seat, rank) => ({
            seat,
            netWorth: 30 - rank * 4,
            completeSets: Math.max(0, 3 - rank),
            bank: 15 - rank * 2,
        })),
    };
}
