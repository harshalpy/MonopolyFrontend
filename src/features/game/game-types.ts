type CardId = string;

interface PlacedCard {
    cardId: CardId;
    asDistrict: string;
}

export interface PropertySet {
    id: string;
    district: string;
    cards: PlacedCard[];
    storefront: CardId | null;
    skyscraper: CardId | null;
}

export interface PublicPlayer {
    seat: number;
    playerId: string;
    isBot: boolean;
    team: number | null;
    handCount: number;
    hand?: CardId[];
    bank: CardId[];
    sets: PropertySet[];
}

export type Prompt =
    | {
          kind: "respond";
          targetSeat: number;
          asSource: boolean;
          vetoCardIds: CardId[];
          payment?: { amountDue: number; suggested: CardId[] };
      }
    | { kind: "pay"; amountDue: number; suggested: CardId[] }
    | { kind: "discard"; count: number };

interface PendingTarget {
    seat: number;
    vetoes: number;
    awaiting: "target" | "source";
    status: "responding" | "paying" | "done" | "cancelled";
    amountDue: number;
}

interface Pending {
    id: string;
    sourceSeat: number;
    cardIds: CardId[];
    effect: {
        kind: string;
        reason?: string;
        amount?: number;
        cardId?: string;
        setId?: string;
        takeCardId?: string;
        giveCardId?: string;
    };
    targets: PendingTarget[];
}

export interface MatchResult {
    winnerSeats: number[];
    reason: "goal" | "timeUp";
    standings: { seat: number; netWorth: number; completeSets: number; bank: number }[];
}

export interface SeatView {
    matchId: string;
    seq: number;
    phase: "playing" | "pending" | "discarding" | "finished";
    you: { seat: number; hand: CardId[]; rent?: Record<string, number> };
    players: PublicPlayer[];
    deckCount: number;
    discardTop: CardId | null;
    turn: { seat: number; playsUsed: number; number: number; playsLeft: number };
    goals: { setsToWin: number; cashToWin: number };
    pending: Pending | null;
    prompts: Prompt[];
    result: MatchResult | null;
}

export type Intent =
    | { kind: "bank"; cardId: CardId }
    | { kind: "lay"; cardId: CardId; asDistrict: string; setId?: string }
    | { kind: "place"; cardId: CardId; setId?: string; asDistrict?: string }
    | { kind: "moveWild"; cardId: CardId; asDistrict: string; setId?: string }
    | { kind: "moveUpgrade"; cardId: CardId; setId: string }
    | { kind: "bankUpgrade"; cardId: CardId }
    | {
          kind: "action";
          cardId: CardId;
          targetSeat?: number;
          targetCardId?: CardId;
          giveCardId?: CardId;
          setId?: string;
      }
    | {
          kind: "rent";
          cardId: CardId;
          district: string;
          targetSeat?: number;
          surgeCardIds?: CardId[];
      }
    | { kind: "respond"; targetSeat: number; vetoCardId?: CardId }
    | { kind: "pay"; cardIds: CardId[] }
    | { kind: "discard"; cardIds: CardId[] }
    | { kind: "endTurn" };

export interface EngineEvent {
    type: string;
    seat?: number;
    [key: string]: unknown;
}

export interface SeatInfo {
    seat: number;
    playerId: string | null;
    name: string;
    image: string | null;
    isBot: boolean;
    away: boolean;
    connected: boolean;
}

export interface GamePayload {
    type: "game.state";
    matchId: string;
    view: SeatView;
    legal: Intent[];
    events: EngineEvent[];
    seats: SeatInfo[];
    startedAt: number;
    deadlines: {
        turnEndsAt: number | null;
        promptEndsAt: number | null;
        clockEndsAt: number | null;
    };
}
