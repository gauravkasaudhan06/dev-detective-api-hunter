# Dev-Detective // GitHub API Hunter

A premium, responsive client-side web application interfacing with the official GitHub REST API. This dashboard lets you search for GitHub profiles, index their latest work, and compare developers in a star-based battle arena.

## Features

1. **Single Hunt (Search Mode)**:
   - Search for any active GitHub user.
   - Beautiful, rich profile cards mapping avatar, name, bio, join date (formatted), and blog/portfolio links.
   - Dynamic skeleton loaders simulating standard web application delays.
   - Friendly and clean "User Not Found" error fallback states.
2. **Developer Battle (Battle Mode)**:
   - Toggle arena view to compare two usernames simultaneously.
   - Uses `Promise.all` to concurrently fetch profiles and repositories in parallel.
   - Calculates **Total Stars** across all public repositories via `Array.prototype.reduce`.
   - Renders visual overlays: Green badge and custom gradient for the Winner, Red badge/styling for the Loser, and Orange for a draw.
3. **API Configuration Panel**:
   - Save a GitHub Personal Access Token (PAT) inside the UI.
   - Caches the PAT to `localStorage` to survive page reloads.
   - Elevates rate limits from 60 to 5,000 queries per hour.

## File Structure

- `index.html` - Base HTML5 structure, settings UI, search/battle input layouts, and SVG icon system.
- `styles.css` - Custom styling tokens, layout grids, animations, skeleton loading definitions, and responsive breakpoints.
- `script.js` - Dynamic DOM binding, request headers utility, async fetch calls, date formatting helper, and comparison metrics.
- `Prompts.md` - Technical descriptions of Promises, Async/Await, and `Promise.all` concurrency.

## Quick Start

1. Clone or download this repository to your local machine.
2. Open `index.html` directly in any web browser (Chrome, Firefox, Safari, Edge) or serve it using a local development server (e.g. VS Code Live Server).
3. (Optional) If you get rate limited, click the gear icon in the top right, add a Personal Access Token (PAT) from your GitHub Developer Settings, and click **Save Token**.
