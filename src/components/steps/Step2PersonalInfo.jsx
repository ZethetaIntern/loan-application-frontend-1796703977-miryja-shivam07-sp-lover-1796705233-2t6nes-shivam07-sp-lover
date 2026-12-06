import React from 'react';
import { useFormContext } from 'react-hook-form';
import Input from '../common/Input';
import ErrorMessage from '../common/ErrorMessage';

export default function Step2PersonalInfo() {
  const {
    register,
    formState: { errors },
  } = useFormContext();

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Step 2: Personal Information</h2>
        <p className="text-xs text-gray-500">Enter details exactly as printed on your PAN card.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Full Name (as per PAN)"
          required
          autoComplete="name"
          placeholder="e.g. Shivam Prasad Raut"
          error={errors.fullName?.message}
          {...register('fullName')}
        />

        <Input
          label="Date of Birth"
          type="date"
          required
          autoComplete="bday"
          error={errors.dob?.message}
          {...register('dob')}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <span className="mb-1.5 block text-sm font-medium text-gray-700">
            Gender <span className="text-xs font-semibold text-brand-error">(Required)</span>
          </span>
          <div className="flex gap-4 pt-1">
            {['Male', 'Female', 'Other'].map((g) => (
              <label key={g} className="inline-flex cursor-pointer items-center gap-2 text-sm text-gray-700">
                <input
                  type="radio"
                  value={g}
                  {...register('gender')}
                  className="h-4 w-4 text-brand-primary focus:ring-brand-primary"
                />
                {g}
              </label>
            ))}
          </div>
          <ErrorMessage message={errors.gender?.message} />
        </div>

        <div>
          <label htmlFor="maritalStatus" className="mb-1 block text-sm font-medium text-gray-700">
            Marital Status <span className="text-xs font-semibold text-brand-error">(Required)</span>
          </label>
          <select
            id="maritalStatus"
            {...register('maritalStatus')}
            className="w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm text-gray-900 focus:border-brand-primary focus:outline-none"
          >
            <option value="">-- Select Status --</option>
            <option value="Single">Single</option>
            <option value="Married">Married</option>
            <option value="Divorced">Divorced</option>
            <option value="Widowed">Widowed</option>
          </select>
          <ErrorMessage message={errors.maritalStatus?.message} />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          label="Father's Name"
          required
          placeholder="Enter father's full name"
          error={errors.fatherName?.message}
          {...register('fatherName')}
        />
        <Input
          label="Mother's Name"
          required
          placeholder="Enter mother's full name"
          error={errors.motherName?.message}
          {...register('motherName')}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Input
          label="Email Address"
          type="email"
          required
          autoComplete="email"
          placeholder="name@example.com"
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="Primary Mobile Number"
          type="tel"
          required
          maxLength={10}
          autoComplete="tel-national"
          placeholder="10-digit mobile"
          error={errors.mobile?.message}
          {...register('mobile')}
        />
        <Input
          label="Alternate Mobile (Optional)"
          type="tel"
          maxLength={10}
          placeholder="Must differ from primary"
          error={errors.alternateMobile?.message}
          {...register('alternateMobile')}
        />
      </div>
    </div>
  );
}