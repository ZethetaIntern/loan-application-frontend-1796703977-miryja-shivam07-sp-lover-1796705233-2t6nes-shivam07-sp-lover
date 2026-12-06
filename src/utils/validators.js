const d = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 2, 3, 4, 0, 6, 7, 8, 9, 5],
  [2, 3, 4, 0, 1, 7, 8, 9, 5, 6],
  [3, 4, 0, 1, 2, 8, 9, 5, 6, 7],
  [4, 0, 1, 2, 3, 9, 5, 6, 7, 8],
  [5, 9, 8, 7, 6, 0, 4, 3, 2, 1],
  [6, 5, 9, 8, 7, 1, 0, 4, 3, 2],
  [7, 6, 5, 9, 8, 2, 1, 0, 4, 3],
  [8, 7, 6, 5, 9, 3, 2, 1, 0, 4],
  [9, 8, 7, 6, 5, 4, 3, 2, 1, 0],
];

const p = [
  [0, 1, 2, 3, 4, 5, 6, 7, 8, 9],
  [1, 5, 7, 6, 2, 8, 3, 0, 9, 4],
  [5, 8, 0, 3, 7, 9, 6, 1, 4, 2],
  [8, 9, 1, 6, 0, 4, 3, 5, 2, 7],
  [9, 4, 5, 3, 1, 2, 6, 8, 7, 0],
  [4, 2, 8, 6, 5, 7, 3, 9, 0, 1],
  [2, 7, 9, 3, 8, 0, 6, 4, 1, 5],
  [7, 0, 4, 6, 9, 1, 3, 2, 5, 8],
];

export function validateAadhaarVerhoeff(aadhaarStr) {
  const cleaned = String(aadhaarStr || '').replace(/\s+/g, '');
  if (!/^\d{12}$/.test(cleaned) || /^[01]/.test(cleaned)) return false;

  let c = 0;
  const invertedArray = cleaned.split('').map(Number).reverse();
  for (let i = 0; i < invertedArray.length; i += 1) {
    c = d[c][p[i % 8][invertedArray[i]]];
  }
  return c === 0;
}

export function validatePAN(panStr, loanType = 'Personal') {
  const pan = String(panStr || '').toUpperCase().trim();
  const baseRegex = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
  if (!baseRegex.test(pan)) {
    return { valid: false, error: 'PAN must be 10 characters in format AAAAA9999A' };
  }

  const fourthChar = pan[3];
  const validEntities = ['P', 'C', 'H', 'A', 'B', 'G', 'J', 'L', 'F', 'T'];
  if (!validEntities.includes(fourthChar)) {
    return {
      valid: false,
      error: 'PAN 4th character must indicate entity type (P for Individual, C for Company, etc.)',
    };
  }

  if ((loanType === 'Personal' || loanType === 'Home') && fourthChar !== 'P') {
    return {
      valid: false,
      error: `For ${loanType} Loans, PAN 4th character must be 'P' (Individual)`,
    };
  }

  if (loanType === 'Business' && !['P', 'C', 'F'].includes(fourthChar)) {
    return {
      valid: false,
      error: "For Business Loans, PAN 4th character must be 'P', 'C', or 'F'",
    };
  }

  return { valid: true, error: null };
}

export function validateGST(gstStr) {
  const gst = String(gstStr || '').toUpperCase().trim();
  const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  return gstRegex.test(gst);
}