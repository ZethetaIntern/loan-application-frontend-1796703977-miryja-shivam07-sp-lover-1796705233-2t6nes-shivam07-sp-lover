import React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import FileUpload from '../common/FileUpload';
import SignatureCanvas from '../common/SignatureCanvas';
import ErrorMessage from '../common/ErrorMessage';

export default function Step7Documents() {
  const {
    control,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();

  const loanType = watch('loanType') || 'Personal';
  const employmentType = watch('employmentType') || 'Salaried';
  const panVerified = Boolean(watch('panVerified'));
  const documents = watch('documents') || {};

  const updateDoc = (key, fileObj) => {
    setValue(
      'documents',
      {
        ...documents,
        [key]: fileObj,
      },
      { shouldValidate: true },
    );
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-gray-900">Step 7: Document Upload & E-Signature</h2>
        <p className="text-xs text-gray-500">
          Images are automatically compressed client-side for fast upload on low-bandwidth connections.
        </p>
      </div>

      <ErrorMessage message={errors.documents?.message} />

      <div className="grid gap-4 sm:grid-cols-2">
        <FileUpload
          label={panVerified ? 'PAN Card Copy (Auto-verified via NSDL)' : 'PAN Card Copy'}
          required={!panVerified}
          maxSizeMB={5}
          fileData={documents.panCard}
          onFileChange={(f) => updateDoc('panCard', f)}
        />

        <FileUpload
          label="Passport Size Photograph"
          required
          accept={{ 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'] }}
          maxSizeMB={2}
          fileData={documents.photograph}
          onFileChange={(f) => updateDoc('photograph', f)}
        />

        <FileUpload
          label="Aadhaar Card (Front)"
          required
          maxSizeMB={5}
          fileData={documents.aadhaarFront}
          onFileChange={(f) => updateDoc('aadhaarFront', f)}
        />

        <FileUpload
          label="Aadhaar Card (Back)"
          required
          maxSizeMB={5}
          fileData={documents.aadhaarBack}
          onFileChange={(f) => updateDoc('aadhaarBack', f)}
        />

        <FileUpload
          label="Bank Statements (Last 6 Months PDF)"
          required
          accept={{ 'application/pdf': ['.pdf'] }}
          maxSizeMB={10}
          fileData={documents.bankStatements}
          onFileChange={(f) => updateDoc('bankStatements', f)}
        />

        {employmentType === 'Salaried' ? (
          <FileUpload
            label="Salary Slips (Last 3 Months PDF)"
            required
            accept={{ 'application/pdf': ['.pdf'] }}
            maxSizeMB={5}
            fileData={documents.salarySlips}
            onFileChange={(f) => updateDoc('salarySlips', f)}
          />
        ) : (
          <FileUpload
            label="ITR Acknowledgment (Last 2 Years PDF)"
            required
            accept={{ 'application/pdf': ['.pdf'] }}
            maxSizeMB={5}
            fileData={documents.itrDocs}
            onFileChange={(f) => updateDoc('itrDocs', f)}
          />
        )}

        {loanType === 'Home' && (
          <FileUpload
            label="Property Title / Sale Agreement (PDF)"
            required
            accept={{ 'application/pdf': ['.pdf'] }}
            maxSizeMB={10}
            fileData={documents.propertyDocs}
            onFileChange={(f) => updateDoc('propertyDocs', f)}
          />
        )}

        {loanType === 'Business' && (
          <>
            <FileUpload
              label="Business Registration Certificate (PDF)"
              required
              accept={{ 'application/pdf': ['.pdf'] }}
              maxSizeMB={5}
              fileData={documents.businessReg}
              onFileChange={(f) => updateDoc('businessReg', f)}
            />
            <FileUpload
              label="GST Returns (Last 4 Quarters PDF)"
              required
              accept={{ 'application/pdf': ['.pdf'] }}
              maxSizeMB={5}
              fileData={documents.gstReturns}
              onFileChange={(f) => updateDoc('gstReturns', f)}
            />
          </>
        )}
      </div>

      <Controller
        name="signatureDataUrl"
        control={control}
        render={({ field }) => (
          <SignatureCanvas
            value={field.value}
            onChange={field.onChange}
            error={errors.signatureDataUrl?.message}
          />
        )}
      />
    </div>
  );
}