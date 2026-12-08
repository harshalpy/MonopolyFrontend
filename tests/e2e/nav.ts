import { expect, type Locator, type Page } from "@playwright/test";

// Matches the `lg` bar. An open menu can hide that nav from role queries, so width decides.
const BAR_NAV_MIN = 1024;

const barNavFits = (page: Page) => (page.viewportSize()?.width ?? 0) >= BAR_NAV_MIN;

/** The bar nav is `lg` and up. Narrower projects use the sheet. */
export async function mainNav(page: Page): Promise<Locator | null> {
    if (!barNavFits(page)) return null;
    const nav = page.getByRole("navigation", { name: "Main" });
    await expect(nav).toBeVisible();
    return nav;
}

export async function openMobileNav(page: Page) {
    await page.getByRole("button", { name: "Open menu" }).click();
    return page.getByRole("navigation", { name: "Mobile" });
}

async function closeMobileNav(page: Page) {
    await page.keyboard.press("Escape");
    await expect(page.getByRole("navigation", { name: "Mobile" })).toBeHidden();
}

export async function clickNavLink(page: Page, name: string) {
    const main = await mainNav(page);
    if (main) {
        // "Play" is a prefix of "Play online".
        await main.getByRole("link", { name, exact: true }).click();
        return;
    }
    const mobile = await openMobileNav(page);
    await mobile.getByRole("link", { name, exact: true }).click();
}

/** Re-open the sheet so a current-page check can see the link that just navigated. */
export async function expectCurrentNavLink(page: Page, name: string) {
    const main = await mainNav(page);
    if (main) {
        await expect(main.getByRole("link", { name, exact: true })).toHaveAttribute(
            "aria-current",
            "page"
        );
        return;
    }
    const mobile = await openMobileNav(page);
    await expect(mobile.getByRole("link", { name, exact: true })).toHaveAttribute(
        "aria-current",
        "page"
    );
    await closeMobileNav(page);
}

export async function clickBannerLink(page: Page, name: string) {
    // A Learn dropdown left open hides the bar from the accessibility tree.
    if (barNavFits(page)) await page.keyboard.press("Escape");
    const main = await mainNav(page);
    if (main) {
        await page.getByRole("banner").getByRole("link", { name, exact: true }).click();
        return;
    }
    // Get the app, Log in, and Sign up sit in the sheet, outside the banner.
    await openMobileNav(page);
    await page.getByRole("dialog").getByRole("link", { name, exact: true }).click();
}
