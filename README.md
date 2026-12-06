# LendSwift NBFC — Production 8-Step Digital Loan Application

A production-grade, WCAG 2.1 AA compliant multi-step loan origination wizard built with **React 19, Vite, Tailwind CSS, React Hook Form, and Zod**, adhering to RBI Digital Lending Guidelines (DL/2022/01).

## Core Features
- **Dynamic Multi-Step Wizard (7/8 Steps):** Dynamically inserts Step 6 (Co-Applicant/Guarantor) for Home Loans, Personal Loans > ₹5,00,000, or Business Loans > ₹20,00,000.
- **Compliance & Checksum Validation:**
  - **PAN Validation:** Format check + 4th-character entity type verification (`P` for Individual, `C/F/H` for Business).
  - **Aadhaar Verhoeff Checksum:** Full mathematical Verhoeff algorithm verification with masked input toggle.
  - **GSTIN Validation:** 15-character checksum validation for Business Owners.
- **Encrypted Auto-Save:** Silent background auto-save every 30 seconds to `localStorage` using Web Crypto API (**AES-256-GCM + PBKDF2**) with a 72-hour TTL and resume prompt.
- **Client-Side Image Compression & E-Signature:** HTML5 Canvas compression for KYC uploads and touch/mouse signature pad.
- **Pre-Approval Key Fact Statement:** Real-time reducing-balance EMI calculation, total interest cost breakdown, affordability warnings (>50% EMI-to-income), and 4 explicit RBI consents.

## Local Setup & Testing
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build production bundle
npm run build

# Run Cypress E2E tests (with dev server running)
npx cypress run
```