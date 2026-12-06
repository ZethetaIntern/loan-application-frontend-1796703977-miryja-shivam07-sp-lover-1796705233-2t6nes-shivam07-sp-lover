import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { v4 as uuidv4 } from 'uuid';
import { ArrowLeft, ArrowRight, Save, CheckCircle } from 'lucide-react';
import { getStepSchema, isStep6Required } from '../../schemas/schemaFactory';
import { useAutoSave, findSavedDraft } from '../../hooks/useAutoSave';
import { calculateLoanSummary } from '../../utils/emiCalculator';
import ProgressBar from './ProgressBar';
import ResumeModal from './ResumeModal';
import SuccessModal from './SuccessModal';
import Step1LoanType from '../steps/Step1LoanType';
import Step2PersonalInfo from '../steps/Step2PersonalInfo';
import Step3KYC from '../steps/Step3KYC';
import Step4Address from '../steps/Step4Address';
import Step5Employment from '../steps/Step5Employment';
import Step6CoApplicant from '../steps/Step6CoApplicant';
import Step7Documents from '../steps/Step7Documents';
import Step8Review from '../steps/Step8Review';

const DEFAULT_VALUES = {
  loanType: 'Personal',
  loanAmount: 300000,
  loanTenure: 24,
  loanPurpose: '',
  referralCode: '',
  sameAsPermanent: true,
  aadhaarConsent: false,
  consentAccuracy: false,
  consentCreditCheck: false,
  consentTerms: false,
  consentCommunications: false,
  documents: {},
  signatureDataUrl: '',
};

export default function Wizard() {
  const [currentStep, setCurrentStep] = useState(1);
  const [savedDraft, setSavedDraft] = useState(null);
  const [referenceId, setReferenceId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const stepContainerRef = useRef(null);

  const methods = useForm({
    defaultValues: DEFAULT_VALUES,
    mode: 'onBlur',
  });

  const formValues = methods.watch();
  const showStep6 = isStep6Required(formValues);

  const activeSteps = useMemo(() => {
    const all = [
      { id: 1, shortTitle: 'Loan Type', title: 'Loan Type & Amount', component: Step1LoanType },
      { id: 2, shortTitle: 'Personal', title: 'Personal Information', component: Step2PersonalInfo },
      { id: 3, shortTitle: 'KYC', title: 'Identity Verification (KYC)', component: Step3KYC },
      { id: 4, shortTitle: 'Address', title: 'Residential Address', component: Step4Address },
      { id: 5, shortTitle: 'Employment', title: 'Employment & Income', component: Step5Employment },
      { id: 6, shortTitle: 'Co-Applicant', title: 'Co-Applicant Details', component: Step6CoApplicant },
      { id: 7, shortTitle: 'Documents', title: 'Documents & E-Signature', component: Step7Documents },
      { id: 8, shortTitle: 'Review', title: 'Review & Pre-Approval', component: Step8Review },
    ];
    return showStep6 ? all : all.filter((s) => s.id !== 6);
  }, [showStep6]);

  const { toastMessage, saveNow, clearDraft } = useAutoSave(formValues, currentStep, 30000);

  useEffect(() => {
    findSavedDraft().then((draft) => {
      if (draft) setSavedDraft(draft);
    });
  }, []);

  // Move focus to first input on step transition (WCAG 2.4.3)
  useEffect(() => {
    const el = stepContainerRef.current?.querySelector('input, select, textarea, button');
    if (el) el.focus({ preventScroll: true });
  }, [currentStep]);

  const handleResume = () => {
    if (!savedDraft) return;
    methods.reset({ ...DEFAULT_VALUES, ...savedDraft.data });
    setCurrentStep(savedDraft.step || 1);
    setSavedDraft(null);
  };

  const handleStartFresh = () => {
    if (savedDraft?.loanType) clearDraft(savedDraft.loanType);
    setSavedDraft(null);
    methods.reset(DEFAULT_VALUES);
    setCurrentStep(1);
  };

  const validateCurrentStep = () => {
    methods.clearErrors();
    const currentData = methods.getValues();
    const schema = getStepSchema(currentStep, currentData);
    const result = schema.safeParse(currentData);

    if (!result.success) {
      result.error.issues.forEach((issue) => {
        const fieldName = issue.path[0] || 'root';
        methods.setError(fieldName, { type: 'manual', message: issue.message });
      });
      return false;
    }

    if (currentStep === 3 && (!currentData.panVerified || !currentData.aadhaarVerified)) {
      if (!currentData.panVerified) {
        methods.setError('panNumber', { type: 'manual', message: 'Please complete PAN verification (blur field)' });
      }
      if (!currentData.aadhaarVerified) {
        methods.setError('aadhaarNumber', { type: 'manual', message: 'Please complete Aadhaar verification (blur field)' });
      }
      return false;
    }

    return true;
  };

  const handleNext = () => {
    if (!validateCurrentStep()) return;
    const idx = activeSteps.findIndex((s) => s.id === currentStep);
    if (idx < activeSteps.length - 1) {
      setCurrentStep(activeSteps[idx + 1].id);
    }
  };

  const handlePrev = () => {
    const idx = activeSteps.findIndex((s) => s.id === currentStep);
    if (idx > 0) {
      setCurrentStep(activeSteps[idx - 1].id);
    }
  };

  const handleFinalSubmit = () => {
    if (isSubmitting) return;
    if (!validateCurrentStep()) return;

    setIsSubmitting(true);
    const id = `LS-${uuidv4().slice(0, 8).toUpperCase()}`;
    clearDraft(formValues.loanType);
    setReferenceId(id);
    setIsSubmitting(false);
  };

  const handleResetAll = () => {
    setReferenceId('');
    methods.reset(DEFAULT_VALUES);
    setCurrentStep(1);
  };

  const CurrentStepObj = activeSteps.find((s) => s.id === currentStep) || activeSteps[0];
  const StepComponent = CurrentStepObj.component;
  const isFirst = CurrentStepObj.id === activeSteps[0].id;
  const isLast = CurrentStepObj.id === 8;

  const allConsentsChecked =
    Boolean(formValues.consentAccuracy) &&
    Boolean(formValues.consentCreditCheck) &&
    Boolean(formValues.consentTerms) &&
    Boolean(formValues.consentCommunications);

  return (
    <FormProvider {...methods}>
      <div className="mx-auto max-w-4xl px-4 py-6 sm:py-10">
        {/* Header */}
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="rounded bg-brand-primary px-2 py-0.5 text-xs font-bold tracking-wide text-white">
              LENDSWIFT NBFC
            </span>
            <h1 className="mt-1 text-2xl font-extrabold text-gray-900">
              Digital Loan Application
            </h1>
          </div>
          <button
            type="button"
            onClick={() => saveNow(methods.getValues(), currentStep)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-xs font-semibold text-gray-700 shadow-sm hover:bg-gray-50"
          >
            <Save className="h-4 w-4 text-brand-primary" />
            Save Draft
          </button>
        </header>

        <ProgressBar steps={activeSteps} currentStep={CurrentStepObj.id} />

        {/* Step Form Card */}
        <form
          ref={stepContainerRef}
          onSubmit={(e) => e.preventDefault()}
          className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm sm:p-8"
        >
          <StepComponent onEditStep={(targetStep) => setCurrentStep(targetStep)} />

          {/* Navigation Footer */}
          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 pt-5">
            <button
              type="button"
              onClick={handlePrev}
              disabled={isFirst}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-gray-300 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ArrowLeft className="h-4 w-4" />
              Previous
            </button>

            {!isLast ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-brand-primary px-6 py-2 text-sm font-semibold text-white shadow-sm hover:bg-brand-primary/90"
              >
                Next Step
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinalSubmit}
                disabled={!allConsentsChecked || isSubmitting}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-brand-accent px-6 py-2 text-sm font-bold text-white shadow-sm hover:bg-brand-accent/90 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <CheckCircle className="h-4 w-4" />
                Submit Application
              </button>
            )}
          </div>
        </form>

        {/* Auto-Save Toast */}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-5 right-5 z-40 rounded-lg bg-gray-900 px-4 py-2.5 text-xs font-medium text-white shadow-lg"
          >
            {toastMessage}
          </div>
        )}

        <ResumeModal draft={savedDraft} onResume={handleResume} onStartFresh={handleStartFresh} />
        <SuccessModal
          referenceId={referenceId}
          formData={formValues}
          summary={calculateLoanSummary(formValues.loanAmount, formValues.loanTenure, formValues.loanType)}
          onReset={handleResetAll}
        />
      </div>
    </FormProvider>
  );
}