import React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { CheckCircle2, Loader2 } from 'lucide-react';
import MaskedInput from '../common/MaskedInput';
import Input from '../common/Input';
import ErrorMessage from '../common/ErrorMessage';
import { useVerification } from '../../hooks/useVerification';

export default function Step3KYC() {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();

  const loanType = watch('loanType') || 'Personal';
  const loanAmount = Number(watch('loanAmount')) || 0;
  const panVerified = watch('panVerified');
  const aadhaarVerified = watch('aadhaarVerified');

  const panHook = useVerification('PAN', loanType);
  const aadhaarHook = useVerification('Aadhaar', loanType);

  const renderBadge = (hook, alreadyVerified) => {
    if (hook.isVerifying) {
      return (
        <span className="inline-flex items-center gap-1 rounded bg-blue-50 px-1.5 py-0.5 text-[11px] font-medium text-brand-primary">
          <Loader2 className="h-3 w-3 animate-spin" />
          Verifying
        </span>
      );
    }
    if (hook.isVerified || alreadyVerified) {
      return (
        <span className="inline-flex items-center gap-1 rounded bg-green-50 px-1.5 py-0.5 text-[11px] font-semibold text-brand-accent">
          <CheckCircle2 className="h-3 w-3" />
          Verified
        </span>
      );
    }
    return null;
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Step 3: Identity Verification (KYC)</h2>
        <p className="text-xs text-gray-500">
          Instant NSDL PAN and UIDAI Aadhaar verification required under RBI Digital Lending guidelines.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Controller
          name="panNumber"
          control={control}
          render={({ field }) => (
            <MaskedInput
              label="PAN Number"
              name="panNumber"
              required
              uppercase
              maxLength={10}
              placeholder="AAAAA9999A"
              value={field.value}
              onChange={(val) => {
                field.onChange(val);
                setValue('panVerified', false);
                panHook.resetVerification();
              }}
              onBlur={async () => {
                field.onBlur();
                const ok = await panHook.verify(field.value);
                setValue('panVerified', ok);
              }}
              error={errors.panNumber?.message || panHook.error}
              rightBadge={renderBadge(panHook, panVerified)}
            />
          )}
        />

        <Controller
          name="aadhaarNumber"
          control={control}
          render={({ field }) => (
            <MaskedInput
              label="Aadhaar Number"
              name="aadhaarNumber"
              required
              maxLength={12}
              placeholder="12-digit Aadhaar"
              value={field.value}
              onChange={(val) => {
                const digits = val.replace(/\D/g, '');
                field.onChange(digits);
                setValue('aadhaarVerified', false);
                aadhaarHook.resetVerification();
              }}
              onBlur={async () => {
                field.onBlur();
                const ok = await aadhaarHook.verify(field.value);
                setValue('aadhaarVerified', ok);
              }}
              error={errors.aadhaarNumber?.message || aadhaarHook.error}
              rightBadge={renderBadge(aadhaarHook, aadhaarVerified)}
            />
          )}
        />
      </div>

      <div className="rounded-xl border border-blue-100 bg-blue-50/50 p-4">
        <label className="flex cursor-pointer items-start gap-3 text-xs text-gray-700">
          <input
            type="checkbox"
            {...register('aadhaarConsent')}
            className="mt-0.5 h-4 w-4 rounded border-gray-300 text-brand-primary focus:ring-brand-primary"
          />
          <span>
            I explicitly consent to LendSwift authenticating my Aadhaar details via UIDAI e-KYC solely
            for credit underwriting of this loan application.
          </span>
        </label>
        <ErrorMessage message={errors.aadhaarConsent?.message} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Voter ID (Optional)"
          placeholder="ABC1234567"
          error={errors.voterId?.message}
          {...register('voterId')}
        />

        {loanType === 'Home' && loanAmount > 5000000 && (
          <Input
            label="Passport Number (Required for Home Loan > ₹50L)"
            placeholder="A1234567"
            error={errors.passportNumber?.message}
            {...register('passportNumber')}
          />
        )}
      </div>
    </div>
  );
}