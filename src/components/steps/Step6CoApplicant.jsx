import React, { useEffect } from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { CheckCircle2, Loader2 } from 'lucide-react';
import Input from '../common/Input';
import CurrencyInput from '../common/CurrencyInput';
import MaskedInput from '../common/MaskedInput';
import ErrorMessage from '../common/ErrorMessage';
import { useVerification } from '../../hooks/useVerification';

export default function Step6CoApplicant() {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();

  const maritalStatus = watch('maritalStatus');
  const currentRel = watch('coApplicantRelationship');
  const coPanVerified = watch('coApplicantPanVerified');
  const panHook = useVerification('PAN', 'Personal');

  useEffect(() => {
    if (maritalStatus === 'Married' && !currentRel) {
      setValue('coApplicantRelationship', 'Spouse');
    }
  }, [maritalStatus, currentRel, setValue]);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Step 6: Co-Applicant / Guarantor Details</h2>
        <p className="text-xs text-gray-500">
          Required for Home Loans, Personal Loans above ₹5,00,000, or Business Loans above ₹20,00,000.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Co-Applicant Full Name (as per PAN)"
          required
          placeholder="Enter full name"
          error={errors.coApplicantName?.message}
          {...register('coApplicantName')}
        />

        <div>
          <label htmlFor="coApplicantRelationship" className="mb-1 block text-sm font-medium text-gray-700">
            Relationship <span className="text-xs font-semibold text-brand-error">(Required)</span>
          </label>
          <select
            id="coApplicantRelationship"
            {...register('coApplicantRelationship')}
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900"
          >
            <option value="">-- Select Relationship --</option>
            <option value="Spouse">Spouse</option>
            <option value="Parent">Parent</option>
            <option value="Sibling">Sibling</option>
            <option value="Business Partner">Business Partner</option>
          </select>
          <ErrorMessage message={errors.coApplicantRelationship?.message} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          name="coApplicantPan"
          control={control}
          render={({ field }) => (
            <MaskedInput
              label="Co-Applicant PAN Number"
              name="coApplicantPan"
              required
              uppercase
              maxLength={10}
              placeholder="AAAAA9999A"
              value={field.value}
              onChange={(val) => {
                field.onChange(val);
                setValue('coApplicantPanVerified', false);
                panHook.resetVerification();
              }}
              onBlur={async () => {
                field.onBlur();
                const ok = await panHook.verify(field.value);
                setValue('coApplicantPanVerified', ok);
              }}
              error={errors.coApplicantPan?.message || panHook.error}
              rightBadge={
                panHook.isVerifying ? (
                  <Loader2 className="h-4 w-4 animate-spin text-brand-primary" />
                ) : panHook.isVerified || coPanVerified ? (
                  <CheckCircle2 className="h-4 w-4 text-brand-accent" />
                ) : null
              }
            />
          )}
        />

        <Controller
          name="coApplicantIncome"
          control={control}
          render={({ field }) => (
            <CurrencyInput
              label="Co-Applicant Monthly Income (INR)"
              name="coApplicantIncome"
              required
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={errors.coApplicantIncome?.message}
            />
          )}
        />
      </div>

      <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
        <label className="flex cursor-pointer items-start gap-3 text-xs text-gray-700">
          <input
            type="checkbox"
            {...register('coApplicantConsent')}
            className="mt-0.5 h-4 w-4 rounded border-gray-300 text-brand-primary"
          />
          <span>
            Co-Applicant confirms consent to act as co-borrower/guarantor and authorizes CIBIL credit bureau verification.
          </span>
        </label>
        <ErrorMessage message={errors.coApplicantConsent?.message} />
      </div>
    </div>
  );
}