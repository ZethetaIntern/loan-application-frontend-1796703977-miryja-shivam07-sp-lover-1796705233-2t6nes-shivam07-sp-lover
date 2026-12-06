import { useState, useCallback } from 'react';
import { validatePAN, validateAadhaarVerhoeff } from '../utils/validators';

export function useVerification(type, loanType = 'Personal') {
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [error, setError] = useState(null);

  const verify = useCallback(async (value) => {
    setIsVerified(false);
    setError(null);

    if (!value) {
      setError(`${type} number is required`);
      return false;
    }

    if (type === 'PAN') {
      const check = validatePAN(value, loanType);
      if (!check.valid) {
        setError(check.error);
        return false;
      }
    } else if (type === 'Aadhaar') {
      if (!validateAadhaarVerhoeff(value)) {
        setError('Invalid 12-digit Aadhaar number (Verhoeff checksum failed)');
        return false;
      }
    }

    setIsVerifying(true);
    await new Promise((resolve) => {
      setTimeout(resolve, 1500);
    });
    setIsVerifying(false);
    setIsVerified(true);
    return true;
  }, [type, loanType]);

  const resetVerification = useCallback(() => {
    setIsVerifying(false);
    setIsVerified(false);
    setError(null);
  }, []);

  return {
    isVerifying,
    isVerified,
    error,
    verify,
    resetVerification,
  };
}