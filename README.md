# Prodesk IT Landing Page Module

Welcome to the digital marketing wing landing page for **Prodesk IT**. This project fulfills the requirements of Sprint 1, demonstrating foundational front-end skills in layout precision, responsive design, dark/light theme systems, micro-interactions, and visual glassmorphism.

To demonstrate frontend mastery, this repository provides two separate implementations:
1. **Raw CSS Version (`index.html`)**: Built using clean semantic HTML5, Flexbox, and CSS Grid.
2. **Tailwind CSS Version (`index-tailwind.html`)**: Migrated to Tailwind CSS utility classes, showcasing styling architecture refactoring.

---

## Live Demo & Version Details
- **Live URL**: [https://prodesk-it-landing-page-one.vercel.app/](https://prodesk-it-landing-page-one.vercel.app/)
- **Repository**: [https://github.com/gauravkasaudhan06/prodesk-it-landing-page](https://github.com/gauravkasaudhan06/prodesk-it-landing-page)

---

## Core Features Included

### Phase 1: Base MVP (Mandatory - P0)
- **Responsive Navbar**: Logo left, navigation links (Home, About, Services, Contact) right. Transitions smoothly into a stacked, overlay-based drawer menu on mobile viewports (<768px).
- **High-Conversion Hero Section**: Custom-designed background with bold typography, custom gradients, and a prominent primary "Get Started" CTA button.
- **Services Grid Module**: An auto-fitting 3-column CSS Grid rendering cards for Web Development, Search Optimization, and Digital Marketing.
- **Semantic Footer**: Standard copyright text and custom inline SVG social media links (GitHub, LinkedIn, Twitter) that dynamically align layout settings.

### Phase 2: UI/UX Enhancements (P1)
- **Theme Controller**: Dark/Light mode toggle built in vanilla JavaScript. Toggles a `.dark` class on the `<body>` element and saves user preferences to `localStorage` for cross-session consistency.
- **Micro-Interactions**: Hover scales/transitions on all buttons, custom rotating-gradient visual effects on card hover, and translation-based z-axis card lifting (`translate-y-[-8px]`) with smooth box-shadow scaling.
- **Sticky Glassmorphic Navbar**: Header scrolls with the viewport and locks to the top, morphing into a frosted glass container utilizing `backdrop-filter: blur(16px)` and translucent borders.

### Phase 3: Stretch Goals & Performance (P2)
- **Tailwind CSS Migration**: Re-architected all layout, theme toggle, responsive breakpoints, and glassmorphic designs into Tailwind CSS utility classes.
- **QA & Performance**: Native HTML elements, descriptive ARIA attributes, SVG-based crisp icon elements, and structured metadata optimize the page for 100/100 Lighthouse performance and accessibility rankings.

---

## File Structure
```text
Prodesk_IT/
├── assets/
│   └── hero_bg.png           # High-resolution glowing mesh gradient backdrop
├── index.html                # Raw CSS version (MVP & UI/UX enhancements)
├── index-tailwind.html       # Migrated Tailwind CSS version
├── styles.css                # Raw CSS stylesheets (variables, grid, variables)
├── script.js                 # Shared JS for menu, stickiness, and theme toggling
├── README.md                 # Project README documentation
└── Prompts.md                # Development AI prompts audit log
```

---

## How to Run Locally

Since the project uses vanilla HTML, CSS, and JS (with standard CDN loading for Tailwind), you can run it using any simple local server.

### Option 1: Python HTTP Server (Recommended)
Open your terminal in the project directory and run:
```bash
python -m http.server 8000
```
Then visit:
- Raw CSS Version: `http://localhost:8000/index.html`
- Tailwind Version: `http://localhost:8000/index-tailwind.html`

### Option 2: VS Code Live Server
Right-click on `index.html` and select **Open with Live Server**.

---

## Staging Deployment Instructions
To satisfy deployment protocols, deploy the files using Vercel or Netlify (Vercel is recommended for simplicity):
1. **GitHub Push**: Commit all files and push them to a public GitHub repository.
2. **Deploy to Vercel**:
   - Go to [Vercel](https://vercel.com/) and link your GitHub account.
   - Import your repository.
   - Choose the default settings (static directory) and hit **Deploy**.
3. **Update Links**: Update the placeholders at the top of this `README.md` file with your live deployed URL and repository URL.
