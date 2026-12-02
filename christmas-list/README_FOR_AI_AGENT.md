# Amazon Wishlist Export — Agent Contract

**Purpose:** canonical, machine-readable snapshot of one Amazon wishlist, for import into a Christmas-list app.

| File | Use |
|---|---|
| `amazon_wishlist.csv` | Primary import. RFC 4180, UTF-8 (no BOM), LF line endings, **every field quoted**. |
| `amazon_wishlist.json` | Same data, typed. Use this if your parser is JSON-native. |
| `amazon_wishlist.schema.json` | JSON Schema (draft 2020-12) for `amazon_wishlist.json`. |

## Hard guarantees

1. **One row = one product.** No merged rows, no blank rows, no header repeats, no section dividers.
2. **`asin` is the primary key.** 10 characters, unique across the file. Never join on `title`.
3. **`row_id`** is 1..N in original wishlist order (Amazon sort: `date-added`). Use it only for ordering, never as an identity across re-exports.
4. **`price` is a bare decimal string** — `"18.22"`. No `$`, no thousands separator, no range. Currency is always in `currency` (`USD`). Never parse currency out of `price`.
5. **No field is empty** except `item_format`, `rating`, `review_count`, which may be `""` (CSV) / `null` (JSON).
6. **Commas and quotes inside titles are escaped per RFC 4180.** Do not split lines on commas — use a real CSV parser.
7. **All URLs are absolute and already percent-encoded.** Do not re-encode them.
8. **Some `image_url` paths contain a literal `+`** (e.g. `.../11dTI-4+epL.jpg`). That `+` is part of the filename. Do **not** URL-decode it to a space and do **not** re-encode it to `%2B`.

## Field reference

| Field | Type | Notes |
|---|---|---|
| `row_id` | integer | Display order, 1-based. |
| `asin` | string(10) | **Primary key.** Amazon product identifier. |
| `title` | string | Full product title as listed. May contain `:`, `,`, `"`, `*`, em dashes, non-ASCII. |
| `authors` | string | Comma-separated. For non-books this is the brand (e.g. `Apple`). |
| `item_category` | enum | `book` \| `stationery` \| `electronics` \| `furniture` \| `card_deck` |
| `item_format` | string | `Hardcover`, `Paperback`, `Mass Market Paperback`, `Kindle Edition`, `Cards`, `Office Product`, `Personal Computers`, or `""`. |
| `is_book` | boolean | `true`/`false` (lowercase in CSV). **Filter on this, not on `item_format`.** |
| `store` | string | Always `Amazon`. |
| `store_domain` | string | Always `amazon.com`. |
| `currency` | string | Always `USD` (ISO 4217). |
| `price` | decimal string | See guarantee 4. |
| `price_status` | enum | `buybox` = normal Amazon price. `no_buybox_lowest_available` = no main offer; `price` is the lowest available (marketplace/used). Treat these as **approximate**. |
| `product_url` | url | Canonical `https://www.amazon.com/dp/{asin}`. Tracking params stripped. Safe to share. |
| `image_url` | url | **Use this one.** Full-resolution cover, no size modifier. |
| `image_url_large` | url | Same image constrained to 500px longest side (`._SL500_`). Good default for cards/grids. |
| `image_url_thumb` | url | 135px thumbnail (`._SS135_`). Lists only — too small for a cover display. |
| `rating` | decimal string | 0.0–5.0, or `""`. |
| `review_count` | integer string | Or `""`. |
| `source_list_url` | url | The wishlist this came from. Identical on every row. |
| `captured_date` | date | `YYYY-MM-DD`. Prices and stock move — re-scrape before relying on them. |

## Image URL resizing

Amazon image URLs take an inline modifier before the extension:

```
https://m.media-amazon.com/images/I/41xL5GaxX8L.jpg            <- image_url (original)
https://m.media-amazon.com/images/I/41xL5GaxX8L._SL500_.jpg    <- longest side 500px
https://m.media-amazon.com/images/I/41xL5GaxX8L._SL800_.jpg    <- longest side 800px
https://m.media-amazon.com/images/I/41xL5GaxX8L._SS300_.jpg    <- square-cropped 300px
```

To build any size: take `image_url` and insert `._SL<pixels>_` before `.jpg`. These are hotlinkable from a browser.

## Rules for the importing agent

- **Do** dedupe on `asin`.
- **Do** use `is_book == true` to get only the books (108 of 113).
- **Do not** treat `price` as current at purchase time — it is a snapshot of `captured_date`.
- **Do not** infer edition or format from `title`; use `item_format`.
- **Do not** rewrite `product_url` with affiliate or tracking parameters unless explicitly instructed.
- If a row's `price_status` is not `buybox`, surface the price as "from $X" rather than a firm price.
