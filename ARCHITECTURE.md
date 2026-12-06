# LendSwift Digital Loan Application - System Architecture

## 1. Wizard Component & Step Registry
- Orchestrates 8 steps with dynamic conditional visibility (Step 6 Co-Applicant activation).
- Combines React Hook Form (useFormContext) with Zod resolvers to avoid per-keystroke re-render cascades.

## 2. Dynamic Cross-Step Validation (schemaFactory.js)
- Loan Type Branching: Personal (max 10L, 12-60m), Home (max 1Cr, 60-360m), Business (max 50L, 12-120m).
- Age + Tenure Cap: DOB in Step 2 enforces age + tenure <= 65 years.
- Conditional Co-Applicant: Activated for Personal > 5L, Business > 20L, or any Home Loan.
- EMI Affordability: Reducing-balance EMI checked against 50% of combined monthly income.

## 3. Security & Encrypted Auto-Save
- Debounced 30s AES-256-GCM encryption via Web Crypto API stored under lendswift_draft_[loanType] with 72h TTL.

## 4. Client-Side Image Compression
- HTML5 Canvas API caps width at 1200px and exports JPEG at 0.7 quality (stepping down to 0.3 if > 2MB).