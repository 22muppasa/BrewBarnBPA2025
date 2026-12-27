"""Run against the Vite preview or a deployed storefront. No accounts or orders."""
import sys
from playwright.sync_api import sync_playwright, expect


def exercise(page, base, width):
    page.goto(base + "/")
    expect(page.get_by_role("heading", name="The Brew Barn")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth") == width
    page.get_by_role("link", name="Explore Menu").click()
    expect(page.locator("article")).to_have_count(9)
    page.wait_for_function("Array.from(document.images).every(img => img.complete && img.naturalWidth > 0)", timeout=25000)
    assert page.evaluate("document.documentElement.scrollWidth") == width
    page.get_by_role("button", name="Coffee", exact=True).click()
    expect(page.locator("article")).to_have_count(4)
    search = page.get_by_role("searchbox")
    search.fill("no such item")
    expect(page.get_by_text("No matches")).to_be_visible()
    page.get_by_text("Show all items").click()
    search.fill("peppermint")
    expect(page.locator("article")).to_have_count(1)
    choose = page.get_by_role("button", name="Choose Peppermint Mocha")
    choose.press("Enter")
    expect(page.get_by_role("dialog")).to_be_visible()
    page.keyboard.press("Escape")
    expect(choose).to_be_focused()
    choose.press("Enter")
    page.get_by_text("Large +$1").click()
    page.get_by_text("Oat", exact=True).click()
    page.get_by_role("button", name="Add to cart · $7.59").click()
    page.get_by_text("View cart").click()
    expect(page.locator(".total b")).to_have_text("$7.59")
    page.locator(".stepper button").nth(1).click()
    page.reload()
    expect(page.locator(".total b")).to_have_text("$15.18")
    page.get_by_text("Back to menu").click()
    choose.click()
    page.get_by_role("button", name="Add to cart · $5.99").click()
    page.get_by_text("View cart").click()
    expect(page.locator("li")).to_have_count(2)
    expect(page.locator(".total b")).to_have_text("$21.17")
    assert page.evaluate("document.documentElement.scrollWidth") == width
    page.locator(".remove").first.click()
    expect(page.locator(".total b")).to_have_text("$5.99")
    page.locator(".remove").click()
    expect(page.get_by_text("Your cart is empty")).to_be_visible()
    page.get_by_role("link", name="Rewards", exact=True).click()
    for _ in range(6):
        page.get_by_text("Add a sample stamp").click()
    expect(page.get_by_text("Free drink unlocked in the demo!")).to_be_visible()
    page.get_by_text("Reset sample card").click()
    expect(page.get_by_text("0 of 6 stamps")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth") == width


if __name__ == "__main__":
    url = (sys.argv[1] if len(sys.argv) > 1 else "http://127.0.0.1:4179").rstrip("/")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(channel="chrome")
        errors = []
        for width in [320, 390, 768, 1024, 1366]:
            tab = browser.new_page(viewport={"width": width, "height": 844})
            tab.set_default_timeout(7000)
            tab.on("pageerror", lambda e: errors.append(str(e)))
            tab.on("request", lambda r: errors.append("Unexpected backend call")
                   if "supabase" in r.url else None)
            exercise(tab, url, width)
            print(f"Passed at {width}px", flush=True)
            tab.close()
        tab = browser.new_page(reduced_motion="reduce")
        for route, title in [("menu", "Our Menu"), ("auth", "The coffee club"),
                             ("rewards", "The coffee club"), ("cart", "Your cart")]:
            response = tab.goto(url + "/" + route)
            assert response.status == 200, route
            expect(tab.locator("h1")).to_have_text(title)
        tab.evaluate("localStorage.setItem('brew-barn-demo-v1', '{broken')")
        tab.reload()
        expect(tab.get_by_text("Your cart is empty")).to_be_visible()
        tab.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw Error('blocked')}})")
        tab.goto(url + "/menu")
        expect(tab.locator(".warning")).to_be_visible()
        tab.locator(".product").first.click()
        tab.locator(".add").click()
        tab.get_by_text("View cart").click()
        expect(tab.locator("li")).to_have_count(1)
        assert not errors, errors
        print("Routes and storage recovery passed")
        browser.close()
