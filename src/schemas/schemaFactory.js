import { z } from 'zod';
import { validatePAN, validateAadhaarVerhoeff, validateGST } from '../utils/validators';

export function calculateAge(dobString) {
  if (!dobString) return 0;
  const dob = new Date(dobString);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age;
}

export function isStep6Required(data = {}) {
  const amount = Number(data.loanAmount) || 0;
  if (data.loanType === 'Home') return true;
  if (data.loanType === 'Personal' && amount > 500000) return true;
  if (data.loanType === 'Business' && amount > 2000000) return true;
  return false;
}

export function getStepSchema(stepNumber, fullData = {}) {
  const loanType = fullData.loanType || 'Personal';
  const age = calculateAge(fullData.dob);

  switch (stepNumber) {
    case 1:
      return z
        .object({
          loanType: z.enum(['Personal', 'Home', 'Business'], {
            required_error: 'Please select a loan type',
          }),
          loanAmount: z
            .number({ invalid_type_error: 'Loan amount is required' })
            .min(50000, 'Minimum loan amount is ₹50,000'),
          loanTenure: z
            .number({ invalid_type_error: 'Loan tenure is required' })
            .min(12, 'Minimum tenure is 12 months'),
          loanPurpose: z.string().min(1, 'Please select a loan purpose'),
          referralCode: z
            .string()
            .optional()
            .refine((val) => !val || /^[A-Za-z0-9]{6,10}$/.test(val), {
              message: 'Referral code must be 6-10 alphanumeric characters',
            }),
        })
        .superRefine((val, ctx) => {
          const maxAmt =
            val.loanType === 'Personal'
              ? 1000000
              : val.loanType === 'Home'
                ? 10000000
                : 5000000;
          if (val.loanAmount > maxAmt) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['loanAmount'],
              message: `Maximum loan amount for ${val.loanType} Loan is ₹${maxAmt.toLocaleString('en-IN')}`,
            });
          }

          const minT = val.loanType === 'Home' ? 60 : 12;
          const maxT =
            val.loanType === 'Personal' ? 60 : val.loanType === 'Home' ? 360 : 120;
          if (val.loanTenure < minT || val.loanTenure > maxT) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['loanTenure'],
              message: `Tenure for ${val.loanType} Loan must be between ${minT} and ${maxT} months`,
            });
          }

          if (age > 0 && age + val.loanTenure / 12 > 65) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['loanTenure'],
              message: 'Age + loan tenure cannot exceed 65 years',
            });
          }
        });

    case 2:
      return z
        .object({
          fullName: z
            .string()
            .min(2, 'Full name must be at least 2 characters')
            .max(100, 'Full name cannot exceed 100 characters')
            .regex(/^[A-Za-z .]+$/, 'Only letters, spaces, and periods are allowed'),
          dob: z.string().min(1, 'Date of birth is required'),
          gender: z.enum(['Male', 'Female', 'Other'], {
            required_error: 'Please select your gender',
          }),
          maritalStatus: z.enum(['Single', 'Married', 'Divorced', 'Widowed'], {
            required_error: 'Please select marital status',
          }),
          fatherName: z
            .string()
            .min(2, "Father's name is required")
            .regex(/^[A-Za-z .]+$/, 'Only letters, spaces, and periods allowed'),
          motherName: z
            .string()
            .min(2, "Mother's name is required")
            .regex(/^[A-Za-z .]+$/, 'Only letters, spaces, and periods allowed'),
          email: z.string().email('Please enter a valid email address'),
          mobile: z
            .string()
            .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number starting with 6-9'),
          alternateMobile: z.string().optional(),
        })
        .superRefine((val, ctx) => {
          const computedAge = calculateAge(val.dob);
          if (computedAge < 21 || computedAge > 65) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['dob'],
              message: 'Applicant age must be between 21 and 65 years',
            });
          }
          if (val.alternateMobile && val.alternateMobile !== '') {
            if (!/^[6-9]\d{9}$/.test(val.alternateMobile)) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['alternateMobile'],
                message: 'Alternate mobile must be 10 digits starting with 6-9',
              });
            } else if (val.alternateMobile === val.mobile) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['alternateMobile'],
                message: 'Alternate mobile must differ from primary mobile number',
              });
            }
          }
        });

    case 3:
      return z
        .object({
          panNumber: z.string().min(1, 'PAN number is required'),
          aadhaarNumber: z.string().min(1, 'Aadhaar number is required'),
          aadhaarConsent: z.literal(true, {
            errorMap: () => ({ message: 'Explicit Aadhaar verification consent is mandatory' }),
          }),
          voterId: z
            .string()
            .optional()
            .refine((v) => !v || /^[A-Z]{3}[0-9]{7}$/.test(v.toUpperCase()), {
              message: 'Voter ID must be 3 letters followed by 7 digits',
            }),
          passportNumber: z
            .string()
            .optional()
            .refine((v) => !v || /^[A-Z][0-9]{7}$/.test(v.toUpperCase()), {
              message: 'Passport must be 1 letter followed by 7 digits',
            }),
          panVerified: z.boolean().optional(),
          aadhaarVerified: z.boolean().optional(),
        })
        .superRefine((val, ctx) => {
          const panCheck = validatePAN(val.panNumber, loanType);
          if (!panCheck.valid) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['panNumber'],
              message: panCheck.error,
            });
          }
          if (!validateAadhaarVerhoeff(val.aadhaarNumber)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['aadhaarNumber'],
              message: 'Invalid 12-digit Aadhaar number (Verhoeff checksum failed)',
            });
          }
        });

    case 4:
      return z
        .object({
          currentAddress1: z.string().min(5, 'Address Line 1 must be at least 5 characters').max(200),
          currentAddress2: z.string().optional(),
          pinCode: z.string().regex(/^\d{6}$/, 'Enter a valid 6-digit PIN code'),
          city: z.string().min(2, 'City is required'),
          state: z.string().min(2, 'State is required'),
          residenceType: z.enum(['Owned', 'Rented', 'Company', 'Family'], {
            required_error: 'Please select residence type',
          }),
          monthlyRent: z.number().optional(),
          yearsAtAddress: z
            .number({ invalid_type_error: 'Years at address is required' })
            .min(0)
            .max(50),
          previousAddress: z.string().optional(),
          sameAsPermanent: z.boolean().optional(),
          permanentAddress1: z.string().optional(),
          permanentPinCode: z.string().optional(),
          permanentCity: z.string().optional(),
          permanentState: z.string().optional(),
        })
        .superRefine((val, ctx) => {
          if (val.residenceType === 'Rented' && (!val.monthlyRent || val.monthlyRent <= 0)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['monthlyRent'],
              message: 'Monthly rent amount is required for rented residence',
            });
          }
          if (val.yearsAtAddress < 1 && (!val.previousAddress || val.previousAddress.trim().length < 5)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['previousAddress'],
              message: 'Previous address is required if living here for less than 1 year',
            });
          }
          if (!val.sameAsPermanent) {
            if (!val.permanentAddress1 || val.permanentAddress1.length < 5) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['permanentAddress1'],
                message: 'Permanent address line 1 is required',
              });
            }
            if (!val.permanentPinCode || !/^\d{6}$/.test(val.permanentPinCode)) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['permanentPinCode'],
                message: 'Valid 6-digit permanent PIN code is required',
              });
            }
            if (!val.permanentCity) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['permanentCity'],
                message: 'Permanent city is required',
              });
            }
            if (!val.permanentState) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['permanentState'],
                message: 'Permanent state is required',
              });
            }
          }
        });

    case 5:
      return z
        .object({
          employmentType: z.enum(['Salaried', 'Self-Employed', 'Business Owner'], {
            required_error: 'Please select employment type',
          }),
          yearsOfExperience: z
            .number({ invalid_type_error: 'Experience is required' })
            .min(0)
            .max(50),
          companyName: z.string().optional(),
          designation: z.string().optional(),
          monthlySalary: z.number().optional(),
          businessName: z.string().optional(),
          businessType: z.string().optional(),
          annualTurnover: z.number().optional(),
          yearsInBusiness: z.number().optional(),
          monthlyBusinessIncome: z.number().optional(),
          gstNumber: z.string().optional(),
          officeAddress: z.string().optional(),
        })
        .superRefine((val, ctx) => {
          if (loanType === 'Business' && val.employmentType === 'Salaried') {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['employmentType'],
              message: 'Business Loans require Self-Employed or Business Owner profile',
            });
          }

          if (val.employmentType === 'Salaried') {
            if (!val.companyName || val.companyName.trim().length < 2) {
              ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['companyName'], message: 'Company name is required' });
            }
            if (!val.designation || val.designation.trim().length < 2) {
              ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['designation'], message: 'Designation is required' });
            }
            if (!val.monthlySalary || val.monthlySalary < 15000) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['monthlySalary'],
                message: 'Minimum monthly net salary must be ₹15,000',
              });
            }
          } else {
            if (!val.businessName || val.businessName.trim().length < 2) {
              ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['businessName'], message: 'Business/Firm name is required' });
            }
            if (!val.businessType) {
              ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['businessType'], message: 'Select business entity type' });
            }
            if (!val.annualTurnover || val.annualTurnover < 300000) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['annualTurnover'],
                message: 'Minimum annual turnover must be ₹3,00,000',
              });
            }
            if (val.yearsInBusiness === undefined || val.yearsInBusiness < 2) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['yearsInBusiness'],
                message: 'Minimum 2 years in business required',
              });
            }
            if (!val.monthlyBusinessIncome || val.monthlyBusinessIncome < 15000) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['monthlyBusinessIncome'],
                message: 'Monthly net income is required (min ₹15,000)',
              });
            }
            if (!val.officeAddress || val.officeAddress.trim().length < 5) {
              ctx.addIssue({
                code: z.ZodIssueCode.custom,
                path: ['officeAddress'],
                message: 'Office/Business address is required',
              });
            }
            if (val.employmentType === 'Business Owner') {
              if (!val.gstNumber || !validateGST(val.gstNumber)) {
                ctx.addIssue({
                  code: z.ZodIssueCode.custom,
                  path: ['gstNumber'],
                  message: 'Valid 15-character GSTIN is required for Business Owners',
                });
              }
            }
          }
        });

    case 6:
      return z
        .object({
          coApplicantName: z.string().min(2, 'Co-applicant name is required'),
          coApplicantRelationship: z.string().min(1, 'Select relationship'),
          coApplicantPan: z.string().min(1, 'Co-applicant PAN is required'),
          coApplicantIncome: z
            .number({ invalid_type_error: 'Co-applicant income is required' })
            .min(10000, 'Minimum co-applicant monthly income is ₹10,000'),
          coApplicantConsent: z.literal(true, {
            errorMap: () => ({ message: 'Co-applicant consent is required' }),
          }),
        })
        .superRefine((val, ctx) => {
          const check = validatePAN(val.coApplicantPan, 'Personal');
          if (!check.valid) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['coApplicantPan'],
              message: check.error,
            });
          }
        });

    case 7:
      return z
        .object({
          documents: z.record(z.any()).optional(),
          signatureDataUrl: z.string().min(20, 'Applicant e-signature is required'),
        })
        .superRefine((val, ctx) => {
          const docs = val.documents || {};
          const empType = fullData.employmentType || 'Salaried';

          if (!fullData.panVerified && !docs.panCard) {
            ctx.addIssue({ code: z.ZodIssueCode.custom, path: ['documents'], message: 'PAN Card copy is required' });
          }
          if (!docs.aadhaarFront || !docs.aadhaarBack) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['documents'],
              message: 'Both Aadhaar Front and Back copies are required',
            });
          }
          if (!docs.bankStatements) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['documents'],
              message: 'Last 6 months Bank Statements PDF is required',
            });
          }
          if (!docs.photograph) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['documents'],
              message: 'Passport-size photograph is required',
            });
          }
          if (empType === 'Salaried' && !docs.salarySlips) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['documents'],
              message: 'Last 3 months Salary Slips PDF is required for Salaried applicants',
            });
          }
          if (empType !== 'Salaried' && !docs.itrDocs) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['documents'],
              message: 'Last 2 years ITR PDF is required for Self-Employed / Business applicants',
            });
          }
          if (loanType === 'Home' && !docs.propertyDocs) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['documents'],
              message: 'Property documents PDF is required for Home Loans',
            });
          }
          if (loanType === 'Business' && (!docs.businessReg || !docs.gstReturns)) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              path: ['documents'],
              message: 'Business Registration and GST Returns PDFs are required for Business Loans',
            });
          }
        });

    case 8:
      return z.object({
        consentAccuracy: z.literal(true, {
          errorMap: () => ({ message: 'Required' }),
        }),
        consentCreditCheck: z.literal(true, {
          errorMap: () => ({ message: 'Required' }),
        }),
        consentTerms: z.literal(true, {
          errorMap: () => ({ message: 'Required' }),
        }),
        consentCommunications: z.literal(true, {
          errorMap: () => ({ message: 'Required' }),
        }),
      });

    default:
      return z.object({});
  }
}