import React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import Input from '../common/Input';
import CurrencyInput from '../common/CurrencyInput';
import ErrorMessage from '../common/ErrorMessage';

const EMP_TYPES = ['Salaried', 'Self-Employed', 'Business Owner'];
const BUSINESS_TYPES = ['Sole Proprietorship', 'Partnership', 'LLP', 'Private Limited'];

export default function Step5Employment() {
  const {
    register,
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();

  const loanType = watch('loanType') || 'Personal';
  const employmentType = watch('employmentType') || '';

  const handleEmploymentChange = (nextType) => {
    setValue('employmentType', nextType, { shouldValidate: true });
    // Clear stale fields from other branches (Section E3.1 QA Stress Test)
    if (nextType === 'Salaried') {
      setValue('businessName', '');
      setValue('businessType', '');
      setValue('annualTurnover', undefined);
      setValue('yearsInBusiness', undefined);
      setValue('monthlyBusinessIncome', undefined);
      setValue('gstNumber', '');
      setValue('officeAddress', '');
    } else {
      setValue('companyName', '');
      setValue('designation', '');
      setValue('monthlySalary', undefined);
      if (nextType === 'Self-Employed') {
        setValue('gstNumber', '');
      }
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Step 5: Employment & Income Details</h2>
        <p className="text-xs text-gray-500">
          Used to verify repayment capacity and EMI-to-income affordability ratio.
        </p>
      </div>

      <div>
        <span className="mb-2 block text-sm font-medium text-gray-700">
          Employment Profile <span className="text-xs font-semibold text-brand-error">(Required)</span>
        </span>
        <div className="grid gap-3 sm:grid-cols-3">
          {EMP_TYPES.map((type) => {
            const disabled = loanType === 'Business' && type === 'Salaried';
            const active = employmentType === type;
            return (
              <label
                key={type}
                className={`rounded-xl border-2 p-3 text-center text-sm font-semibold transition-all ${
                  disabled
                    ? 'cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400'
                    : active
                      ? 'cursor-pointer border-brand-primary bg-blue-50 text-brand-primary'
                      : 'cursor-pointer border-gray-200 bg-white text-gray-700 hover:border-gray-300'
                }`}
              >
                <input
                  type="radio"
                  value={type}
                  disabled={disabled}
                  checked={active}
                  onChange={() => handleEmploymentChange(type)}
                  className="sr-only"
                />
                {type}
              </label>
            );
          })}
        </div>
        <ErrorMessage message={errors.employmentType?.message} />
      </div>

      <Input
        label="Total Years of Work / Business Experience"
        type="number"
        required
        placeholder="e.g. 4"
        error={errors.yearsOfExperience?.message}
        {...register('yearsOfExperience', { valueAsNumber: true })}
      />

      {employmentType === 'Salaried' && (
        <div className="space-y-4 rounded-xl border border-gray-200 bg-gray-50/70 p-4">
          <h3 className="text-sm font-bold text-gray-800">Salaried Employment Details</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Employer / Company Name"
              required
              placeholder="e.g. Tata Consultancy Services"
              error={errors.companyName?.message}
              {...register('companyName')}
            />
            <Input
              label="Current Designation"
              required
              placeholder="e.g. Systems Engineer"
              error={errors.designation?.message}
              {...register('designation')}
            />
          </div>
          <Controller
            name="monthlySalary"
            control={control}
            render={({ field }) => (
              <CurrencyInput
                label="Monthly Net Take-Home Salary (INR)"
                name="monthlySalary"
                required
                value={field.value}
                onChange={field.onChange}
                onBlur={field.onBlur}
                error={errors.monthlySalary?.message}
              />
            )}
          />
        </div>
      )}

      {(employmentType === 'Self-Employed' || employmentType === 'Business Owner') && (
        <div className="space-y-4 rounded-xl border border-gray-200 bg-gray-50/70 p-4">
          <h3 className="text-sm font-bold text-gray-800">{employmentType} Details</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Business / Firm Name"
              required
              placeholder="Enter registered firm name"
              error={errors.businessName?.message}
              {...register('businessName')}
            />
            <div>
              <label htmlFor="businessType" className="mb-1 block text-sm font-medium text-gray-700">
                Entity Constitution <span className="text-xs font-semibold text-brand-error">(Required)</span>
              </label>
              <select
                id="businessType"
                {...register('businessType')}
                className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900"
              >
                <option value="">-- Select Type --</option>
                {BUSINESS_TYPES.map((bt) => (
                  <option key={bt} value={bt}>
                    {bt}
                  </option>
                ))}
              </select>
              <ErrorMessage message={errors.businessType?.message} />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <Controller
              name="annualTurnover"
              control={control}
              render={({ field }) => (
                <CurrencyInput
                  label="Annual Turnover (INR)"
                  name="annualTurnover"
                  required
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  error={errors.annualTurnover?.message}
                />
              )}
            />
            <Input
              label="Years in Business"
              type="number"
              required
              placeholder="Min 2 years"
              error={errors.yearsInBusiness?.message}
              {...register('yearsInBusiness', { valueAsNumber: true })}
            />
            <Controller
              name="monthlyBusinessIncome"
              control={control}
              render={({ field }) => (
                <CurrencyInput
                  label="Monthly Net Income (INR)"
                  name="monthlyBusinessIncome"
                  required
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  error={errors.monthlyBusinessIncome?.message}
                />
              )}
            />
          </div>

          {employmentType === 'Business Owner' && (
            <Input
              label="15-Character GSTIN"
              required
              maxLength={15}
              placeholder="09AAAAA0000A1Z5"
              error={errors.gstNumber?.message}
              {...register('gstNumber')}
            />
          )}

          <Input
            label="Office / Business Address"
            required
            placeholder="Full commercial address"
            error={errors.officeAddress?.message}
            {...register('officeAddress')}
          />
        </div>
      )}
    </div>
  );
}