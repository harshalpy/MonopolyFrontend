import type { Catalogue, CatalogueCard } from "@/schemas/game";

type District = Catalogue["districts"][number];

type DistrictRow = [
    id: string,
    name: string,
    rent: number[],
    value: number,
    color: string,
    group: string,
];

const DISTRICT_ROWS: DistrictRow[] = [
    ["harbor-lane", "Harbor Lane", [1, 3], 1, "#b07a52", "Brown"],
    ["sky-terrace", "Sky Terrace", [1, 2, 4], 1, "#7cc7f2", "Light Blue"],
    ["blossom-row", "Blossom Row", [1, 3, 4], 2, "#c07ce0", "Purple"],
    ["ember-quarter", "Ember Quarter", [2, 3, 5], 2, "#f39a3c", "Orange"],
    ["crimson-plaza", "Crimson Plaza", [2, 4, 6], 3, "#ef5350", "Red"],
    ["sunbeam-court", "Sunbeam Court", [2, 4, 7], 3, "#f6cf4a", "Yellow"],
    ["evergreen-heights", "Evergreen Heights", [3, 5, 7], 4, "#3fbf7a", "Green"],
    ["midnight-bay", "Midnight Bay", [4, 8], 4, "#6b8cff", "Dark Blue"],
    ["transit-lines", "Transit Lines", [1, 2, 3, 5], 2, "#a3a9b3", "Railroad"],
    ["power-water", "Power & Water", [1, 3], 2, "#a6e27a", "Utility"],
];

const DISTRICTS: District[] = DISTRICT_ROWS.map(([id, name, rent, value, color, group]) => ({
    id,
    name,
    rent,
    value,
    color,
    group,
    upgradable: group !== "Railroad" && group !== "Utility",
}));

const valueOf = (id: string) => DISTRICTS.find((d) => d.id === id)?.value ?? 1;

const property = (districtId: string, street: string, name: string): CatalogueCard => {
    const id = `prop-${districtId}-${street}`;
    return {
        id,
        type: "property",
        name,
        value: valueOf(districtId),
        art: id,
        district: districtId,
    };
};

const money = (value: number, copy: string): CatalogueCard => ({
    id: `money-${value}-${copy}`,
    type: "money",
    name: value === 10 ? "Mynt vault" : "Mynt note",
    value,
    art: `money-${value}`,
});

const action = (art: string, name: string, value: number, kind: string): CatalogueCard => ({
    id: `action-${art}-a`,
    type: "action",
    name,
    value,
    art: `action-${art}`,
    action: kind,
});

const CARDS: CatalogueCard[] = [
    property("harbor-lane", "dockside-walk", "Dockside Walk"),
    property("harbor-lane", "lantern-pier", "Lantern Pier"),
    property("sky-terrace", "cloudview-avenue", "Cloudview Avenue"),
    property("sky-terrace", "skylark-street", "Skylark Street"),
    property("sky-terrace", "aurora-way", "Aurora Way"),
    property("blossom-row", "petal-lane", "Petal Lane"),
    property("ember-quarter", "copper-street", "Copper Street"),
    property("ember-quarter", "forge-alley", "Forge Alley"),
    property("crimson-plaza", "ruby-boulevard", "Ruby Boulevard"),
    property("crimson-plaza", "cardinal-court", "Cardinal Court"),
    property("crimson-plaza", "scarlet-gate", "Scarlet Gate"),
    property("sunbeam-court", "marigold-drive", "Marigold Drive"),
    property("evergreen-heights", "fern-hill", "Fern Hill"),
    property("evergreen-heights", "cedar-rise", "Cedar Rise"),
    property("midnight-bay", "starlight-quay", "Starlight Quay"),
    property("midnight-bay", "sapphire-point", "Sapphire Point"),
    property("transit-lines", "metro-line", "Metro Line"),
    property("transit-lines", "skyrail", "Skyrail"),
    property("power-water", "solar-works", "Solar Works"),
    money(1, "a"),
    money(2, "a"),
    money(3, "a"),
    money(4, "a"),
    money(5, "a"),
    money(5, "b"),
    money(10, "a"),
    action("hostile-takeover", "Hostile Takeover", 5, "hostileTakeover"),
    action("veto", "Veto", 4, "veto"),
    action("quick-grab", "Quick Grab", 3, "quickGrab"),
    action("collect-dues", "Collect Dues", 3, "collectDues"),
    action("windfall", "Windfall", 1, "windfall"),
    action("storefront", "Storefront", 3, "storefront"),
    {
        id: "wild-blossom-row-ember-quarter-a",
        type: "wild",
        name: "Twin Wild",
        value: 2,
        art: "wild-blossom-row-ember-quarter",
        districts: ["blossom-row", "ember-quarter"],
    },
    {
        id: "wild-spectrum-a",
        type: "wild",
        name: "Spectrum Wild",
        value: 0,
        art: "wild-spectrum",
        districts: DISTRICTS.map((d) => d.id),
    },
    {
        id: "rent-crimson-plaza-sunbeam-court-a",
        type: "rent",
        name: "Twin Rent",
        value: 1,
        art: "rent-crimson-plaza-sunbeam-court",
        districts: ["crimson-plaza", "sunbeam-court"],
    },
    {
        id: "rent-citywide-a",
        type: "rent",
        name: "Citywide Rent",
        value: 3,
        art: "rent-citywide",
        districts: "any",
    },
];

export const FIXTURE_CATALOGUE: Catalogue = { districts: DISTRICTS, cards: CARDS };
