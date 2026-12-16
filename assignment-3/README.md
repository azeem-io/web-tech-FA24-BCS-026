# Assignment 3 — Interactive Game Store

Name: Azeem Sarwar  
Roll number: FA24-BCS-026

Same reference site as Assignment 2: GOG, https://www.gog.com/en/.
The store keeps Assignment 2's Bootstrap layout and artwork, adding plain JavaScript.

## Run

From the repository root:

```sh
python -m http.server 8765
```

Open http://localhost:8765/assignment-3/index.html.
Use a web server: opening the HTML with `file://` will block `fetch('products.json')`.
Bootstrap CSS loads from a CDN and needs an internet connection.

## Try the flow

1. Add games from the listing; the header counts total copies.
2. Open any game for its details and add a chosen quantity.
3. Open Cart. Change quantities or remove games; subtotals and the total update.
4. Reload or navigate to another page; the cart is restored from browser storage.
5. Continue to checkout. Submit empty or invalid fields to see the errors.
6. Enter valid contact and billing details and complete the demo. A confirmation appears and the cart clears.

The checkout is a client-side demonstration: it takes no payment and sends no order.
Contact details are not saved in browser storage. A real API and accounts come in Assignment 4.

## Files and concepts

- `products.json`: eight products, with IDs, names, prices, artwork, genres and descriptions.
- `store.js`: Fetch API, shared in-memory cart array, localStorage persistence, badge updates and cent-based totals. Stored IDs and quantities are checked on load.
- `catalog.js`: renders the product grid using `map`; loads product details from the URL's `id` parameter; handles Add to Cart.
- `cart.js`: renders `cart.html`, changes quantity and removes items. The cart uses `map`, `filter` and `reduce`.
- `checkout.js`: validates fields with regular expressions and blocks invalid submission using `preventDefault`. Errors are associated with their fields and focus moves to the first invalid field.
- `styles.css`: the original styles plus cart, checkout, feedback and responsive rules.

Quantities must be whole numbers from 1 to 99 per game. The limit keeps the demo manageable; it is not a stock count. Prices are converted to cents before arithmetic.

Phone examples accepted: `0300-1234567`, `03001234567`, `+923001234567`.
Email validation checks basic format, not whether a mailbox exists. Name and address fields also reject empty/too-short input.

## Verification

Checked in Chrome:

- All eight products load through a successful JSON request.
- Two Cyberpunk copies plus one Ghostwire total $78.97; changing Cyberpunk to three updates the total to $110.96.
- Cart persists across navigation and reloads. Removing the last item shows an empty cart.
- Blank, zero, fractional and over-limit quantities do not replace a valid quantity.
- Empty fields and invalid email/phone block checkout. Valid submission confirms the demo and clears the cart.
- Direct checkout with an empty cart is blocked; unknown product IDs show a not-found message.
- Malformed saved JSON recovers to an empty cart. Additional isolated checks cover invalid saved items, unavailable storage and failed product requests.
- Phone, tablet and desktop layouts were checked. Browser console evidence is included in the PDF.

The completion PDF contains the task statement, running screenshots and all HTML, CSS, JavaScript and JSON source as selectable text. Screenshots are also saved in `screenshots/`.

Task source: https://usmanlive.com/fa26-web-tech-course/

Artwork: GOG; prices are fixed coursework examples.
AI assistance: OpenAI Codex (ChatGPT).
