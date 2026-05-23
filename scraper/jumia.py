import asyncio
from playwright.async_api import async_playwright
import mysql.connector
import os
from dotenv import load_dotenv

load_dotenv()

DB_CONFIG = {
    "host": os.getenv("DB_HOST", "localhost"),
    "user": os.getenv("DB_USER", "root"),
    "password": os.getenv("DB_PASSWORD", "admin123"),
    "database": os.getenv("DB_NAME", "pricecompare"),
}

async def scrape_jumia(search_term):
    results = []
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()
        url = f"https://www.jumia.co.ke/catalog/?q={search_term.replace(' ', '+')}"
        print(f"Scraping Jumia for: {search_term}")
        try:
            await page.goto(url, timeout=30000)
            await page.wait_for_selector("article.prd", timeout=10000)
            products = await page.query_selector_all("article.prd")
            for product in products[:10]:
                name_el = await product.query_selector("h3.name")
                price_el = await product.query_selector("div.prc")
                link_el = await product.query_selector("a.core")
                name = await name_el.inner_text() if name_el else None
                price_text = await price_el.inner_text() if price_el else None
                href = await link_el.get_attribute("href") if link_el else None
                if name and price_text:
                    try:
                        price = float(price_text.replace("KSh", "").replace(",", "").strip())
                        results.append({
                            "name": name.strip(),
                            "price": price,
                            "platform": "Jumia Kenya",
                            "url": f"https://www.jumia.co.ke{href}" if href else ""
                        })
                    except ValueError:
                        continue
        except Exception as e:
            print(f"Jumia scraping error: {e}")
        finally:
            await browser.close()
    return results

def save_to_db(products):
    if not products:
        print("No Jumia products to save")
        return
    conn = mysql.connector.connect(**DB_CONFIG)
    cur = conn.cursor()
    for item in products:
        cur.execute("SELECT id FROM products WHERE name LIKE %s LIMIT 1", (item["name"],))
        row = cur.fetchone()
        if row:
            product_id = row[0]
        else:
            cur.execute("INSERT INTO products (name) VALUES (%s)", (item["name"],))
            product_id = cur.lastrowid
        cur.execute(
            "INSERT INTO price_history (product_id, platform, price, url) VALUES (%s, %s, %s, %s)",
            (product_id, item["platform"], item["price"], item["url"])
        )
    conn.commit()
    cur.close()
    conn.close()
    print(f"Saved {len(products)} Jumia products")

if __name__ == "__main__":
    results = asyncio.run(scrape_jumia("laptop"))
    save_to_db(results)