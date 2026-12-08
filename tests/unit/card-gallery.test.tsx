import { describe, expect, it } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { CardGallery } from "@/features/landing/cards/card-gallery";

describe("<CardGallery />", () => {
    it("lists every unique face and filters by type", () => {
        render(<CardGallery />);

        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
            "Every Monopoly Deal–style face in the deck."
        );
        expect(screen.getByRole("img", { name: "Hostile Takeover card" })).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Action" }));
        expect(screen.getByRole("img", { name: "Hostile Takeover card" })).toBeInTheDocument();
        expect(screen.queryByRole("img", { name: "Mynt vault card" })).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "Wild" }));
        expect(screen.getByRole("img", { name: "Spectrum Wild card" })).toBeInTheDocument();
        expect(
            screen.queryByRole("img", { name: "Hostile Takeover card" })
        ).not.toBeInTheDocument();
    });
});
