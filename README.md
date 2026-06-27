# Cash-Flow: Personal Salary & Expense Tracker

Welcome to **Cash-Flow**, a premium, high-fidelity Salary & Expense Tracker module built for Sprint 2 (Logic & Data). This module is engineered entirely in vanilla HTML, CSS, and JavaScript (without framework abstractions like React) to demonstrate a strong command of DOM manipulation, asynchronous network requests, browser persistence, and mathematical state calculations.

---

## Core Features & Phase Deliverables

### Phase 1: Base MVP (Mandatory - P0)
- **Salary Setup**: Input field to set your monthly income, updating visual cards instantly.
- **Expense Logger**: Log transactions with item names and monetary amounts.
- **Mathematical Engine**: Live updates showing: **Total Salary - Total Expenses = Remaining Balance**.
- **Form Validation**: Clean error highlights and animated toast alerts preventing empty inputs or negative values.

### Phase 2: Persistence & Visualization (P1)
- **LocalStorage Integration**: Application state automatically serializes and restores on browser refreshes.
- **Delete Transactions**: Action buttons to remove single expense cards. This automatically updates storage, redrafts the charts, and updates financial totals instantly.
- **Doughnut/Pie Chart**: Integrates **Chart.js** via CDN to represent the dynamic visual division of "Remaining Balance" vs. "Spent Expenses."

### Phase 3: Stretch Goals & External APIs (P2)
- **Report Generation (PDF)**: Seamless client-side PDF export utilizing **jsPDF** and **jsPDF-AutoTable** containing structural invoice tables, transaction dates, and debt warnings.
- **Currency Conversion (API)**: A dual-currency toggle (INR $\leftrightarrow$ USD) dynamically fetching rates from the keyless **Frankfurter API** and converting all values (inputs, display numbers, charts, and PDF records) on the fly.
- **Threshold Alerts**: Triggers a critical red UI card highlight and slides down a warning alert banner when your Remaining Balance drops below **10%** of your total salary.

---

## File Structure

```text
Prodesk_IT/
├── index.html       # Single-page semantic dashboard structure & CDN imports
├── styles.css       # Custom design system, glassmorphism panel styles, and warning pulses
├── script.js        # Core controller logic, state management, API fetches, and exports
└── README.md        # Technical project documentation
```

---

## Libraries & Integration Credits

All third-party tools are injected dynamically via CDN to maintain a zero-configuration footprint:
1. **Google Fonts**: Google *Outfit* (headers) and *Plus Jakarta Sans* (interface typography).
2. **FontAwesome Icons**: UI decoration and card branding.
3. **Chart.js**: Clean, responsive vector charts.
4. **jsPDF & jsPDF-AutoTable**: Client-side document assembly.
5. **Frankfurter API**: Reliable currency exchange rates.

---

## How to Run Locally

You can serve this static dashboard using any basic HTTP web server.

### Option 1: Python Server (Recommended)
Open your terminal in the repository directory and run:
```bash
python -m http.server 8000
```
Then visit [http://localhost:8000/index.html](http://localhost:8000/index.html).

### Option 2: Node.js (http-server)
If you have npm installed, run:
```bash
npx http-server -p 8000
```
Then open [http://localhost:8000](http://localhost:8000) in your browser.
