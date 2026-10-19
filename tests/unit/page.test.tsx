import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import HomePage from "@/app/page";

describe("<HomePage />", () => {
    it("greets the visitor", () => {
        render(<HomePage />);

        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Hii");
    });
});
