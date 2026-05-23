import asyncio
from jumia import scrape_jumia, save_to_db as save_jumia
from kilimall import scrape_kilimall, save_to_db as save_kilimall

SEARCH_TERMS = ["laptop", "phone", "tv", "refrigerator", "microwave"]

async def run_all():
    for term in SEARCH_TERMS:
        print(f"\nScraping: {term}")
        jumia_results = await scrape_jumia(term)
        save_jumia(jumia_results)
        kilimall_results = scrape_kilimall(term)
        save_kilimall(kilimall_results)
        print(f"Completed: {term}")

if __name__ == "__main__":
    print("Starting all scrapers...")
    asyncio.run(run_all())
    print("\nAll scraping completed!")