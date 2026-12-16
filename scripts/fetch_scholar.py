"""Sync publications from Google Scholar (via SerpAPI) into data/publications.json.

Runs from the GitHub Action in .github/workflows/scholar-sync.yml.
Needs the repository secret SERPAPI_KEY. Keeps the old file if anything fails.
"""
import json, os, sys, datetime, urllib.parse, urllib.request

AUTHOR_ID = "g1ERx2cAAAAJ"
OUT = os.path.join(os.path.dirname(__file__), "..", "data", "publications.json")


def get(params):
    url = "https://serpapi.com/search.json?" + urllib.parse.urlencode(params)
    with urllib.request.urlopen(url, timeout=60) as r:
        return json.load(r)


def main():
    key = os.environ.get("SERPAPI_KEY")
    if not key:
        sys.exit("SERPAPI_KEY is not set; keeping the existing publication list.")

    pubs, metrics, start = [], {}, 0
    while True:
        d = get({"engine": "google_scholar_author", "author_id": AUTHOR_ID, "api_key": key,
                 "num": 100, "start": start, "sort": "pubdate", "hl": "en"})
        if "error" in d:
            sys.exit("SerpAPI error: " + d["error"])
        if start == 0:
            for row in d.get("cited_by", {}).get("table", []):
                for k in ("citations", "h_index", "i10_index"):
                    if k in row:
                        metrics[k] = row[k].get("all")
        arts = d.get("articles", [])
        for a in arts:
            year = a.get("year") or ""
            pubs.append({
                "title": a.get("title", "").strip(),
                "authors": a.get("authors", ""),
                "venue": a.get("publication", ""),
                "year": int(year) if str(year).isdigit() else None,
                "citations": (a.get("cited_by") or {}).get("value") or 0,
                "link": a.get("link", ""),
            })
        if len(arts) < 100:
            break
        start += 100

    old = []
    if os.path.exists(OUT):
        with open(OUT, encoding="utf-8") as f:
            old = json.load(f).get("publications", [])
    if old and len(pubs) < len(old) // 2:
        sys.exit(f"Got {len(pubs)} entries, previously {len(old)}; refusing to overwrite.")

    with open(OUT, "w", encoding="utf-8") as f:
        json.dump({"updated": datetime.date.today().isoformat(), "source": "Google Scholar",
                   "metrics": metrics, "publications": pubs}, f, ensure_ascii=False, indent=1)
    print(f"Saved {len(pubs)} publications; metrics {metrics}")


if __name__ == "__main__":
    main()
