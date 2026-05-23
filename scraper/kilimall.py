import requests
from bs4 import BeautifulSoup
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

HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}

def scrape_kilimall(search_term):
    results = []
    print(f"Scraping Kilimall for: {search_term}")
    try:
        url = f"https://www.kilimall.co.ke/search?q={search_term.replace(' ', '%20')}"
        response = requests.get(url, headers=HEADERS, timeout=15)
        soup = BeautifulSoup(response.text, "html.parser")
        items = soup.select(".product-item")
        for item in items[:10]:
            name_el = item.select_one(".product-title")
            price_el = item.select_one(".product-price")
            link_el = item.select_one("a")
            if name_el and price_el:
                price_text = price_el.get_text(strip=True).replace("KSh", "").replace(",", "").strip()
                try:
                    price = float(price_text)
                    results.append({
                        "name": name_el.get_text(strip=True),
                        "price": price,
                        "platform": "Kilimall",
                        "url": "https://www.kilimall.co.ke" + link_el["href"] if link_el else ""
                    })
                except ValueError:
                    continue
    except Exception as e:
        print(f"Kilimall scraping error: {e}")
    return results

def save_to_db(products):
    if not products:
        print("No Kilimall products to save")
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
    print(f"Saved {len(products)} Kilimall products")

if __name__ == "__main__":
    results = scrape_kilimall("laptop")
    save_to_db(results)