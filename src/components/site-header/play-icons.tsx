import type { PLAY_LINKS, LEARN_LINKS } from "./nav-links";
import {
    CoinsIcon,
    GlobeIcon,
    LayersIcon,
    Gamepad2Icon,
    BookOpenIcon,
    ScrollTextIcon,
    SwatchBookIcon,
    CalendarDaysIcon,
    GraduationCapIcon,
    type LucideIcon,
} from "lucide-react";

export const PLAY_ICONS: Record<(typeof PLAY_LINKS)[number]["href"], LucideIcon> = {
    "/play": Gamepad2Icon,
    "/online": GlobeIcon,
    "/daily": CalendarDaysIcon,
    "/coin-tables": CoinsIcon,
};

export const LEARN_ICONS: Record<(typeof LEARN_LINKS)[number]["href"], LucideIcon> = {
    "/learn": GraduationCapIcon,
    "/how-to-play": BookOpenIcon,
    "/rules": ScrollTextIcon,
    "/cards": SwatchBookIcon,
    "/modes": LayersIcon,
};
