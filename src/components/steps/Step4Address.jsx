import React, { useState } from 'react';
import { useFormContext } from 'react-hook-form';
import Input from '../common/Input';
import CurrencyInput from '../common/CurrencyInput';
import ErrorMessage from '../common/ErrorMessage';
import { usePinCodeLookup } from '../../hooks/usePinCodeLookup';
import { Controller } from 'react-hook-form';

export default function Step4Address() {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();

  const { lookupPin, lookupError } = usePinCodeLookup();
  const [expectedState, setExpectedState] = useState('');

  const residenceType = watch('residenceType');
  const yearsAtAddress = Number(watch('yearsAtAddress'));
  const sameAsPermanent = watch('sameAsPermanent');
  const currentState = watch('state');

  const handlePinBlur = async (e) => {
    const res = await lookupPin(e.target.value);
    if (res) {
      setValue('city', res.city, { shouldValidate: true });
      setValue('state', res.state, { shouldValidate: true });
      setExpectedState(res.state);
    } else {
      setExpectedState('');
    }
  };

  const stateMismatchWarning =
    expectedState && currentState && expectedState.toLowerCase() !== currentState.toLowerCase();

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Step 4: Residential Address Details</h2>
        <p className="text-xs text-gray-500">Enter your 6-digit PIN code to auto-fill city and state.</p>
      </div>

      <Input
        label="Current Address Line 1"
        required
        autoComplete="address-line1"
        placeholder="House/Flat No., Building, Street"
        error={errors.currentAddress1?.message}
        {...register('currentAddress1')}
      />

      <Input
        label="Current Address Line 2 (Optional)"
        autoComplete="address-line2"
        placeholder="Landmark, Sector, Locality"
        {...register('currentAddress2')}
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <Input
            label="PIN Code"
            required
            maxLength={6}
            autoComplete="postal-code"
            placeholder="e.g. 201010"
            error={errors.pinCode?.message}
            {...register('pinCode', { onBlur: handlePinBlur })}
          />
          {lookupError && <p className="mt-1 text-xs text-brand-warning">{lookupError}</p>}
        </div>

        <Input
          label="City"
          required
          autoComplete="address-level2"
          error={errors.city?.message}
          {...register('city')}
        />

        <div>
          <Input
            label="State"
            required
            autoComplete="address-level1"
            error={errors.state?.message}
            {...register('state')}
          />
          {stateMismatchWarning && (
            <p className="mt-1 text-xs font-medium text-brand-warning">
              Warning: PIN code belongs to {expectedState}.
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="residenceType" className="mb-1 block text-sm font-medium text-gray-700">
            Residence Type <span className="text-xs font-semibold text-brand-error">(Required)</span>
          </label>
          <select
            id="residenceType"
            {...register('residenceType')}
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-brand-primary focus:outline-none"
          >
            <option value="">-- Select Residence Type --</option>
            <option value="Owned">Owned</option>
            <option value="Rented">Rented</option>
            <option value="Company">Company Provided</option>
            <option value="Family">Family / Parental</option>
          </select>
          <ErrorMessage message={errors.residenceType?.message} />
        </div>

        <Input
          label="Years at Current Address"
          type="number"
          required
          placeholder="e.g. 3"
          error={errors.yearsAtAddress?.message}
          {...register('yearsAtAddress', { valueAsNumber: true })}
        />
      </div>

      {residenceType === 'Rented' && (
        <Controller
          name="monthlyRent"
          control={control}
          render={({ field }) => (
            <CurrencyInput
              label="Monthly Rent Amount (INR)"
              name="monthlyRent"
              required
              value={field.value}
              onChange={field.onChange}
              onBlur={field.onBlur}
              error={errors.monthlyRent?.message}
            />
          )}
        />
      )}

      {!Number.isNaN(yearsAtAddress) && yearsAtAddress < 1 && (
        <Input
          label="Previous Residential Address"
          required
          placeholder="Required when staying < 1 year at current address"
          error={errors.previousAddress?.message}
          {...register('previousAddress')}
        />
      )}

      <div className="border-t pt-4">
        <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-gray-800">
          <input
            type="checkbox"
            {...register('sameAsPermanent')}
            className="h-4 w-4 rounded border-gray-300 text-brand-primary"
          />
          Permanent address is same as current address
        </label>

        {!sameAsPermanent && (
          <div className="mt-4 space-y-4 rounded-xl border border-gray-200 bg-gray-50 p-4">
            <h3 className="text-sm font-bold text-gray-800">Permanent Address</h3>
            <Input
              label="Permanent Address Line 1"
              required
              error={errors.permanentAddress1?.message}
              {...register('permanentAddress1')}
            />
            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label="Permanent PIN Code"
                required
                maxLength={6}
                error={errors.permanentPinCode?.message}
                {...register('permanentPinCode')}
              />
              <Input
                label="Permanent City"
                required
                error={errors.permanentCity?.message}
                {...register('permanentCity')}
              />
              <Input
                label="Permanent State"
                required
                error={errors.permanentState?.message}
                {...register('permanentState')}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}