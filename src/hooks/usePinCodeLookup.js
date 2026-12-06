import { useState, useCallback } from 'react';
import pinCodeData from '../utils/pinCodeData.json';

export function usePinCodeLookup() {
  const [isLoading, setIsLoading] = useState(false);
  const [lookupError, setLookupError] = useState(null);

  const lookupPin = useCallback(async (pinCode) => {
    const cleaned = String(pinCode || '').trim();
    setLookupError(null);

    if (!/^\d{6}$/.test(cleaned)) {
      return null;
    }

    setIsLoading(true);
    await new Promise((resolve) => {
      setTimeout(resolve, 300);
    });
    setIsLoading(false);

    const record = pinCodeData[cleaned];
    if (!record) {
      setLookupError('PIN code not found in database. Please enter City & State manually.');
      return null;
    }

    return record;
  }, []);

  return { lookupPin, isLoading, lookupError };
}