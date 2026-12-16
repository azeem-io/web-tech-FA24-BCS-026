# Lab 3 — DOM and Event Handling Drills

Name: Azeem Sarwar  
Roll number: FA24-BCS-026

Three standalone exercises using plain HTML, CSS and JavaScript.

## Run

Open `quantity.html` in a browser and use the navigation to switch exercises.
No dependencies or build step are needed. Alternatively, from the repository root:

```sh
python -m http.server 8765
```

Visit http://localhost:8765/lab-3/quantity.html.

## Exercises

- `quantity.html` / `quantity.js`: click events update a quantity starting at 1. The minus button is disabled at 1, and `Math.max` also enforces the lower bound.
- `search.html` / `search.js`: the input event filters 10 hardcoded game names using `filter` and `includes`. Search ignores letter case and surrounding spaces. Clearing restores all games; unmatched searches show an empty-state message.
- `email.html` / `email.js`: the input event checks the email with a regular expression. Valid format shows a green check; invalid format shows a red error. Clearing restores the hint. This checks basic format, not whether the mailbox exists.
- `styles.css`: shared styling, responsive layout, and visible keyboard focus.

## Browser checks

Checked in Chrome at desktop (1100px) and phone (375px) widths:

- Quantity increases and decreases; repeated decrement attempts cannot go below 1.
- All 10 products render initially; `WITCHER` matches two games, unmatched input shows no results, and clearing restores all 10.
- Invalid email formats are rejected; ordinary and plus-addressed emails pass; clearing resets feedback.
- No horizontal overflow at phone width.

Screenshots are in `screenshots/`. The completion PDF includes the task statement, running screenshots, and all HTML, JavaScript and CSS as selectable text.

Task source: https://usmanlive.com/fa26-web-tech-course/

AI assistance: OpenAI Codex (ChatGPT).
