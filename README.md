# LendSwift - Multi-Step Digital Loan Application Form

Production-grade 8-step digital lending application built with React 18, Vite, Tailwind CSS, React Hook Form, Zod, and Cypress following RBI Digital Lending Guidelines (DL/2022/01).

## Setup & Commands
- Install: npm install
- Dev Server: npm run dev
- Lint: npm run lint
- Build: npm run build
- E2E Tests: npx cypress run

## Key Architecture Decisions
- Wizard Pattern + Step Registry over monolithic form to isolate step state and prevent data loss on back navigation.
- React Hook Form + Zod over Formik/Yup for uncontrolled ref-based performance and composable cross-step schemas.
- Web Crypto API (AES-256-GCM) for zero-dependency PII encryption in LocalStorage.