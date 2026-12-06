import React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import Input from '../common/Input';
import CurrencyInput from '../common/CurrencyInput';
import ErrorMessage from '../common/ErrorMessage';

const LOAN_TYPES = [
  { id: 'Personal', label: 'Personal Loan', desc: 'Up to ₹10,00,000 • 12–60 months • 10.5% p.a.' },
  { id: 'Home', label: 'Home Loan', desc: 'Up to ₹1,00,00,000 • 60–360 months • 8.5% p.a.' },
  { id: 'Business', label: 'Business Loan', desc: 'Up to ₹50,00,000 • 12–120 months • 14.0% p.a.' },
];

const PURPOSE_OPTIONS = {
  Personal: ['Medical Emergency', 'Wedding / Family Event', 'Home Renovation', 'Debt Consolidation', 'Travel / Education'],
  Home: ['Purchase New Flat/House', 'Plot Purchase + Construction', 'Home Extension', 'Balance Transfer'],
  Business: ['Working Capital', 'Machinery / Equipment Purchase', 'Business Expansion', 'Inventory Stocking'],
};

const TENURE_OPTIONS = {
  Personal: [12, 24, 36, 48, 60],
  Home: [60, 120, 180, 240, 300, 360],
  Business: [12, 24, 36, 48, 60, 84, 120],
};

export default function Step1LoanType() {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();

  const selectedLoanType = watch('loanType') || 'Personal';

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Step 1: Loan Type & Basic Details</h2>
        <p className="text-xs text-gray-500">Select your loan product to configure eligibility limits.</p>
      </div>

      <div>
        <span className="mb-2 block text-sm font-medium text-gray-700">
          Select Loan Product <span className="text-xs font-semibold text-brand-error">(Required)</span>
        </span>
        <div className="grid gap-3 sm:grid-cols-3">
          {LOAN_TYPES.map((item) => {
            const active = selectedLoanType === item.id;
            return (
              <label
                key={item.id}
                className={`cursor-pointer rounded-xl border-2 p-3.5 transition-all ${
                  active
                    ? 'border-brand-primary bg-blue-50/70 shadow-sm'
                    : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  value={item.id}
                  {...register('loanType', {
                    onChange: (e) => {
                      const nextType = e.target.value;
                      setValue('loanPurpose', '');
                      setValue('loanTenure', TENURE_OPTIONS[nextType][0]);
                    },
                  })}
                  className="sr-only"
                />
                <p className="text-sm font-bold text-gray-900">{item.label}</p>
                <p className="mt-1 text-xs text-gray-600">{item.desc}</p>
              </label>
            );
          })}
        </div>
        <ErrorMessage message={errors.loanType?.message} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          name="loanAmount"
          control={control}
          render={({ field }) => (
            <CurrencyInput
              label="Loan Amount (INR)"
              name="loanAmount"
              required
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={errors.loanAmount?.message}
              placeholder="e.g. 300000"
            />
          )}
        />

        <div>
          <label htmlFor="loanTenure" className="mb-1 block text-sm font-medium text-gray-700">
            Loan Tenure (Months) <span className="text-xs font-semibold text-brand-error">(Required)</span>
          </label>
          <select
            id="loanTenure"
            {...register('loanTenure', { valueAsNumber: true })}
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
          >
            {TENURE_OPTIONS[selectedLoanType].map((m) => (
              <option key={m} value={m}>
                {m} Months ({(m / 12).toFixed(1).replace('.0', '')} Years)
              </option>
            ))}
          </select>
          <ErrorMessage message={errors.loanTenure?.message} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="loanPurpose" className="mb-1 block text-sm font-medium text-gray-700">
            Purpose of Loan <span className="text-xs font-semibold text-brand-error">(Required)</span>
          </label>
          <select
            id="loanPurpose"
            {...register('loanPurpose')}
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
          >
            <option value="">-- Select Purpose --</option>
            {PURPOSE_OPTIONS[selectedLoanType].map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
          <ErrorMessage message={errors.loanPurpose?.message} />
        </div>

        <Input
          label="Referral Code (Optional)"
          placeholder="e.g. SWIFT26"
          error={errors.referralCode?.message}
          {...register('referralCode')}
        />
      </div>
    </div>
  );
}