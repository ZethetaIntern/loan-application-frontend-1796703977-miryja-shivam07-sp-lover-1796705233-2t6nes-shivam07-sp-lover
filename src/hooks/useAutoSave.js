import { useEffect, useRef, useState, useCallback } from 'react';
import { encryptData, decryptData } from '../utils/encryption';

const TTL_MS = 72 * 60 * 60 * 1000; // 72 hours

export function useAutoSave(formState, currentStep, interval = 30000) {
  const [toastMessage, setToastMessage] = useState('');
  const timerRef = useRef(null);

  const loanType = formState?.loanType || 'Personal';
  const storageKey = `lendswift_draft_${loanType}`;

  const saveNow = useCallback(async (dataToSave, stepToSave) => {
    try {
      const type = dataToSave?.loanType || 'Personal';
      const key = `lendswift_draft_${type}`;
      // Exclude raw File objects before serialization
      const sanitized = { ...dataToSave, documents: undefined };
      const encrypted = await encryptData(sanitized);
      const payload = {
        version: '1.0',
        timestamp: new Date().toISOString(),
        step: stepToSave,
        loanType: type,
        data: encrypted,
      };
      localStorage.setItem(key, JSON.stringify(payload));
      const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setToastMessage(`Draft saved at ${timeStr}`);
      setTimeout(() => setToastMessage(''), 2000);
    } catch {
      // Fail silently on storage quota errors
    }
  }, []);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      saveNow(formState, currentStep);
    }, interval);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [formState, currentStep, interval, saveNow]);

  const clearDraft = useCallback((type = loanType) => {
    localStorage.removeItem(`lendswift_draft_${type}`);
  }, [loanType]);

  return { toastMessage, saveNow, clearDraft, storageKey };
}

export async function findSavedDraft() {
  const types = ['Personal', 'Home', 'Business'];
  for (let i = 0; i < types.length; i += 1) {
    const raw = localStorage.getItem(`lendswift_draft_${types[i]}`);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        const age = Date.now() - new Date(parsed.timestamp).getTime();
        if (parsed.version === '1.0' && age < TTL_MS && parsed.data) {
          // eslint-disable-next-line no-await-in-loop
          const decrypted = await decryptData(parsed.data);
          return {
            loanType: parsed.loanType,
            step: parsed.step || 1,
            data: decrypted,
          };
        }
        localStorage.removeItem(`lendswift_draft_${types[i]}`);
      } catch {
        localStorage.removeItem(`lendswift_draft_${types[i]}`);
      }
    }
  }
  return null;
}