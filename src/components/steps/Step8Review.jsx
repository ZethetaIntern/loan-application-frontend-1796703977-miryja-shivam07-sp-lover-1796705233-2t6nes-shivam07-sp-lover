import React, { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import { Edit3, AlertTriangle } from 'lucide-react';
import { calculateLoanSummary, formatINR } from '../../utils/emiCalculator';
import { isStep6Required } from '../../schemas/schemaFactory';

export default function Step8Review({ onEditStep }) {
  const {
    register,
    watch,
    formState: { errors },
  } = useFormContext();

  const [emiOverrideConsent, setEmiOverrideConsent] = useState(false);

  const data = watch();
  const summary = calculateLoanSummary(data.loanAmount, data.loanTenure, data.loanType);

  const primaryIncome =
    data.employmentType === 'Salaried'
      ? Number(data.monthlySalary) || 0
      : Number(data.monthlyBusinessIncome) || 0;
  const coIncome = isStep6Required(data) ? Number(data.coApplicantIncome) || 0 : 0;
  const totalMonthlyIncome = primaryIncome + coIncome;
  const emiRatio = totalMonthlyIncome > 0 ? (summary.emi / totalMonthlyIncome) * 100 : 0;
  const highEmiWarning = emiRatio > 50;

  const maskStr = (val) => {
    const s = String(val || '');
    return s.length > 4 ? `${'•'.repeat(s.length - 4)}${s.slice(-4)}` : s;
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Step 8: Key Fact Statement & Final Review</h2>
        <p className="text-xs text-gray-500">
          Review your sanction terms carefully as mandated by RBI Digital Lending Guidelines.
        </p>
      </div>

      {/* Pre-Approval Key Fact Statement Card */}
      <div className="rounded-2xl border border-brand-primary/20 bg-gradient-to-br from-brand-primary to-blue-900 p-5 text-white shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/15 pb-3">
          <div>
            <p className="text-xs uppercase tracking-wider text-blue-200">Pre-Approval Key Fact Statement</p>
            <h3 className="text-xl font-bold">{data.loanType} Loan Offer</h3>
          </div>
          <span className="rounded-full bg-brand-accent px-3 py-1 text-xs font-bold text-white">
            {summary.annualRate}% p.a. Fixed
          </span>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <p className="text-xs text-blue-200">Principal Amount</p>
            <p className="text-base font-bold">{formatINR(data.loanAmount)}</p>
          </div>
          <div>
            <p className="text-xs text-blue-200">Estimated Monthly EMI</p>
            <p className="text-base font-bold text-green-300">{formatINR(summary.emi)}</p>
          </div>
          <div>
            <p className="text-xs text-blue-200">Total Interest Cost</p>
            <p className="text-base font-bold">{formatINR(summary.totalCostOfBorrowing)}</p>
          </div>
          <div>
            <p className="text-xs text-blue-200">Processing Fee (1%)</p>
            <p className="text-base font-bold">{formatINR(summary.processingFee)}</p>
          </div>
        </div>
      </div>

      {highEmiWarning && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900">
          <div className="flex items-start gap-2">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-brand-warning" />
            <div>
              <p className="font-bold">
                High EMI-to-Income Ratio ({emiRatio.toFixed(1)}% of {formatINR(totalMonthlyIncome)}/mo)
              </p>
              <p className="mt-1">
                Your estimated EMI exceeds 50% of combined monthly income. Please confirm additional affordability acknowledgment below.
              </p>
              <label className="mt-2 flex cursor-pointer items-center gap-2 font-semibold">
                <input
                  type="checkbox"
                  checked={emiOverrideConsent}
                  onChange={(e) => setEmiOverrideConsent(e.target.checked)}
                />
                I acknowledge the higher EMI obligation and wish to proceed.
              </label>
            </div>
          </div>
        </div>
      )}

      {/* Section-by-Section Summary */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 p-4 text-xs">
          <div className="mb-2 flex items-center justify-between">
            <h4 className="font-bold text-gray-800">1. Loan & Personal Details</h4>
            <button
              type="button"
              onClick={() => onEditStep(2)}
              className="inline-flex items-center gap-1 text-brand-primary hover:underline"
            >
              <Edit3 className="h-3.5 w-3.5" /> Edit
            </button>
          </div>
          <p><span className="text-gray-500">Applicant:</span> {data.fullName}</p>
          <p><span className="text-gray-500">DOB / Gender:</span> {data.dob} ({data.gender})</p>
          <p><span className="text-gray-500">Mobile / Email:</span> {data.mobile} • {data.email}</p>
          <p><span className="text-gray-500">Purpose:</span> {data.loanPurpose} ({data.loanTenure}m)</p>
        </div>

        <div className="rounded-xl border border-gray-200 p-4 text-xs">
          <div className="mb-2 flex items-center justify-between">
            <h4 className="font-bold text-gray-800">2. KYC & Employment</h4>
            <button
              type="button"
              onClick={() => onEditStep(3)}
              className="inline-flex items-center gap-1 text-brand-primary hover:underline"
            >
              <Edit3 className="h-3.5 w-3.5" /> Edit
            </button>
          </div>
          <p><span className="text-gray-500">PAN:</span> {maskStr(data.panNumber)} (Verified)</p>
          <p><span className="text-gray-500">Aadhaar:</span> {maskStr(data.aadhaarNumber)} (Verified)</p>
          <p><span className="text-gray-500">City / PIN:</span> {data.city}, {data.state} - {data.pinCode}</p>
          <p><span className="text-gray-500">Profile:</span> {data.employmentType} ({formatINR(totalMonthlyIncome)}/mo)</p>
        </div>
      </div>

      {/* Captured E-Signature Preview */}
      {data.signatureDataUrl && (
        <div className="rounded-xl border border-gray-200 p-4">
          <div className="mb-2 flex items-center justify-between">
            <span className="text-xs font-bold text-gray-800">Captured E-Signature</span>
            <button
              type="button"
              onClick={() => onEditStep(7)}
              className="inline-flex items-center gap-1 text-xs text-brand-primary hover:underline"
            >
              <Edit3 className="h-3.5 w-3.5" /> Re-sign
            </button>
          </div>
          <img
            src={data.signatureDataUrl}
            alt="Applicant Signature"
            className="h-20 rounded border bg-gray-50 p-2"
          />
        </div>
      )}

      {/* 4 Explicit RBI Consents */}
      <div className="space-y-2.5 rounded-xl border border-gray-200 bg-gray-50 p-4 text-xs text-gray-700">
        <p className="font-bold text-gray-900">Mandatory Explicit Consents (RBI DL/2022/01)</p>

        <label className="flex cursor-pointer items-start gap-2.5">
          <input type="checkbox" {...register('consentAccuracy')} className="mt-0.5 h-4 w-4" />
          <span>1. I confirm that all information and documents submitted are true and accurate.</span>
        </label>
        {errors.consentAccuracy && <p className="text-brand-error">Please accept accuracy declaration.</p>}

        <label className="flex cursor-pointer items-start gap-2.5">
          <input type="checkbox" {...register('consentCreditCheck')} className="mt-0.5 h-4 w-4" />
          <span>2. I explicitly authorize LendSwift to fetch my credit report from CIBIL / Equifax.</span>
        </label>
        {errors.consentCreditCheck && <p className="text-brand-error">Credit bureau consent is mandatory.</p>}

        <label className="flex cursor-pointer items-start gap-2.5">
          <input type="checkbox" {...register('consentTerms')} className="mt-0.5 h-4 w-4" />
          <span>3. I have read the Key Fact Statement, 3-day Cooling-Off Period policy, and Terms & Conditions.</span>
        </label>
        {errors.consentTerms && <p className="text-brand-error">Please accept the Terms & Conditions.</p>}

        <label className="flex cursor-pointer items-start gap-2.5">
          <input type="checkbox" {...register('consentCommunications')} className="mt-0.5 h-4 w-4" />
          <span>4. I consent to receive loan status updates via SMS, Email, and WhatsApp.</span>
        </label>
        {errors.consentCommunications && <p className="text-brand-error">Communication consent is required.</p>}
      </div>

      <p className="text-[11px] text-gray-500">
        Nodal Grievance Officer: grievance@lendswift.in | RBI Sachet Ombudsman Escalation Available.
      </p>
    </div>
  );
}