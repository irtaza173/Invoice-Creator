<div align="center">

# 🧾 Invoice Creator

**Create, save and export professional invoices as PDF, right in your browser.**

[![Deploy](https://github.com/irtaza173/Invoice-Creator/actions/workflows/deploy.yml/badge.svg)](https://github.com/irtaza173/Invoice-Creator/actions/workflows/deploy.yml)
![React](https://img.shields.io/badge/React-19-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/license-MIT-green)

### [▶ Live demo](https://irtaza173.github.io/Invoice-Creator/?demo)

<img src="docs/screenshot.png" alt="Invoice Creator screenshot" width="100%" />

</div>

## ✨ Features

- **Live A4 preview** that updates as you type
- **Line items** you can add, remove and reorder, with per-line totals
- **Tax, and a percentage or fixed discount** with correct rounding (discount is applied before tax)
- **10 currencies**, formatted for your locale with `Intl.NumberFormat`
- **Branding:** upload your logo and choose an accent colour
- **Saved invoices** with status (draft / sent / paid), automatic **overdue** detection and an outstanding total
- **Smart defaults:** auto-numbered `INV-YYYY-NNNN`, and your business details carry over to the next invoice
- **One-click PDF** via a dedicated print stylesheet (A4, no browser chrome)
- **Responsive:** side-by-side on desktop, edit/preview tabs on smaller screens
- **Private by design:** everything stays in your browser's `localStorage`, with no backend and no tracking

## 🚀 Run locally

```bash
npm install
npm run dev      # http://localhost:5173  (add ?demo for sample data)
npm run build    # production build in dist/
```

## 🧱 Structure

```
src/
├── invoice.ts   → types, totals/rounding, numbering, persistence
├── App.tsx      → layout, saved-invoice list, actions
├── Editor.tsx   → form for parties, items, pricing, branding
├── Preview.tsx  → the printable A4 invoice
├── demo.ts      → sample invoices for ?demo
└── index.css    → design system + print stylesheet
```

Every push to `main` is built and deployed to GitHub Pages by [`deploy.yml`](.github/workflows/deploy.yml).

## 📄 License

MIT © Irtaza Nadeem
