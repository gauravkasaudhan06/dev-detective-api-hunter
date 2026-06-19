# AI Prompts Log - Prodesk IT Landing Page

This log outlines the AI prompt framework used during the architectural planning and execution of the Prodesk IT Landing Page module.

---

## 1. Planning & Design System Setup
* **Objective**: Define custom CSS variables, layout values, typography scales, and a responsive structure.
* **Prompt**:
  > "Design a raw CSS custom variables system for light and dark themes using a modern slate palette (white background for light theme, deep slate `#0b0f19` for dark theme) and vibrant blue (`#2563eb`) as the primary tone. Include styling rules for typography using 'Outfit' and 'Plus Jakarta Sans', global reset elements, layout transitions, and card shadow scales."

---

## 2. Shared Behavior (JavaScript Toggle Controllers)
* **Objective**: Implement theme selection persistence, scroll tracking, and viewport hamburger states.
* **Prompt**:
  > "Write a standard-compliant vanilla Javascript module that:
  > 1. Restores light or dark mode theme settings on startup from localStorage, falling back to window.matchMedia system preferences.
  > 2. Tracks scrolling position to add a '.scrolled' class on the page header when vertical offsets exceed 20px.
  > 3. Implements accessibility tags (such as aria-expanded toggles) and toggle states for a mobile navigation drawer layout."

---

## 3. High-Conversion Hero Banner Asset Generation
* **Objective**: Generate a futuristic glowing design asset for background layouts.
* **Prompt**:
  > "Sleek, modern abstract background for a tech landing page. Radial glowing mesh gradients of neon blue, deep violet, and dark slate. High-tech, clean, minimalist, dark aesthetic, premium look, 16:9 ratio, no text, smooth dark shadows, high resolution, digital art."

---

## 4. Semantic Markup Design (Raw CSS Layout)
* **Objective**: Build the semantic base structure using raw HTML and standard CSS.
* **Prompt**:
  > "Create a landing page layout structure containing:
  > 1. Header with logo, 4 nav items (Home, About, Services, Contact), theme toggle checkbox inputs, and menu button.
  > 2. Hero section with custom taglines, main title heading ('We Build Digital Experiences'), descriptions, and CTA group.
  > 3. Services CSS Grid rendering 3 articles for Web Development, Search Optimization, and Digital Marketing with SVG icons.
  > 4. Footer with social links and navigation elements.
  > Ensure each interactive button and input contains proper accessibility tags (aria-labels) and descriptive IDs."

---

## 5. Tailwind CSS Layout Migration
* **Objective**: Refactor the raw HTML and CSS into Tailwind Utility classes.
* **Prompt**:
  > "Migrate the raw CSS landing page to a Tailwind CSS static configuration. Build custom colors, gradients, and font families inside tailwind.config object. Map scroll sticky headers, card translations, transition scales, and responsive dark states to tailwind's utility grid and flex components."
