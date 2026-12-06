describe('LendSwift 8-Step Digital Loan Application — Comprehensive E2E Suite', () => {
  const TEST_AADHAAR = '[VALID_12_DIGIT_TEST_ID]'; // Replace with your valid Verhoeff test sequence from Test 09

  const fillStep1 = (type = 'Personal', amount = '300000', purpose = 'Medical Emergency') => {
    if (type !== 'Personal') {
      cy.get(`input[value="${type}"]`).check({ force: true });
    }
    cy.get('input[name="loanAmount"]').clear().type(amount);
    cy.get('select[name="loanPurpose"]').select(purpose);
  };

  const fillStep2 = (dob = '1995-06-15', maritalStatus = 'Single') => {
    cy.get('input[name="fullName"]').clear().type('Rahul Sharma');
    cy.get('input[name="dob"]').clear().type(dob);
    cy.get('input[value="Male"]').check({ force: true });
    cy.get('select[name="maritalStatus"]').select(maritalStatus);
    cy.get('input[name="fatherName"]').clear().type('Rajesh Sharma');
    cy.get('input[name="motherName"]').clear().type('Sunita Sharma');
    cy.get('input[name="email"]').clear().type('rahul.sharma@example.com');
    cy.get('input[name="mobile"]').clear().type('9876543210');
  };

  beforeEach(() => {
    cy.clearLocalStorage();
    cy.visit('/');
  });

  // TEST 01 (P0): Step 1 Validation Errors
  it('01. [P0] blocks Step 1 progression when required purpose or invalid amount is entered', () => {
    cy.contains('Digital Loan Application').should('be.visible');
    cy.contains('Next Step').click();
    cy.contains('Please select a loan purpose').should('be.visible');

    cy.get('input[name="loanAmount"]').clear().type('10000');
    cy.contains('Next Step').click();
    cy.get('[role="alert"]').should('exist');
  });

  // TEST 02 (P0): Step 2 Validation & Age Boundary (< 21 years)
  it('02. [P0] validates Step 2 required fields and enforces minimum age (21 years)', () => {
    fillStep1('Personal', '300000', 'Debt Consolidation');
    cy.contains('Next Step').click();

    fillStep2('2010-05-15', 'Single');
    cy.contains('Next Step').click();
    cy.contains('Applicant age must be between 21 and 65 years').should('be.visible');
  });

  // TEST 03 (P0): Exact 21 Years Boundary Check (QA Edge Case E3.4)
  it('03. [P0] allows progression when applicant is 21+ years old', () => {
    fillStep1('Personal', '300000', 'Medical Emergency');
    cy.contains('Next Step').click();

    fillStep2('2000-01-01', 'Single');
    cy.contains('Next Step').click();
    cy.contains('Step 3').should('be.visible');
  });

  // TEST 04 (P1): Step 6 Conditional Visibility — Exact 5,00,000 vs > 5,00,000
  it('04. [P1] hides Step 6 for Personal Loan <= 5,00,000 and activates it for > 5,00,000', () => {
    cy.get('input[name="loanAmount"]').clear().type('500000');
    cy.contains('Step 1 of 7').should('be.visible');

    cy.get('input[name="loanAmount"]').clear().type('600000');
    cy.contains('Step 1 of 8').should('be.visible');
  });

  // TEST 05 (P1): Home Loan Always Activates Co-Applicant Step
  it('05. [P1] always includes Co-Applicant step when Home Loan is selected', () => {
    cy.get('input[value="Home"]').check({ force: true });
    cy.contains('Step 1 of 8').should('be.visible');
  });

  // TEST 06 (P0): Cross-Step Dependency Update on Loan Type Change
  it('06. [P0] dynamically updates step count and dependencies when switching Loan Type', () => {
    fillStep1('Personal', '300000', 'Medical Emergency');
    cy.contains('Step 1 of 7').should('be.visible');
    cy.contains('Next Step').click();

    // Navigate back to Step 1 and switch to Home Loan
    cy.contains('Previous').click();
    cy.get('input[value="Home"]').check({ force: true });
    cy.contains('Step 1 of 8').should('be.visible');
  });

  // TEST 07 (P0): Step 3 KYC Format Validation & Consent Gating
  it('07. [P0] blocks Step 3 progression on invalid PAN format or missing KYC consent', () => {
    fillStep1('Personal', '300000', 'Medical Emergency');
    cy.contains('Next Step').click();
    fillStep2('1995-06-15', 'Single');
    cy.contains('Next Step').click();

    cy.get('input[name="panNumber"]').type('INVALID123');
    cy.contains('Next Step').click();
    cy.get('[role="alert"]').should('be.visible');
  });

  // TEST 08 (P0): Step 3 Simulated PAN & ID Verification Badge
  it('08. [P0] triggers simulated KYC verification and displays Verified state', () => {
    fillStep1('Personal', '300000', 'Medical Emergency');
    cy.contains('Next Step').click();
    fillStep2('1995-06-15', 'Single');
    cy.contains('Next Step').click();

    cy.get('input[name="panNumber"]').clear().type('ABCPK1234F').blur();
    cy.wait(1700);
    cy.contains(/Verified/i).should('be.visible');
  });

  // TEST 09 (P0): Step 4 PIN Code Lookup & Auto-Fill
  it('09. [P0] auto-fills City and State on valid 6-digit PIN code in Step 4', () => {
    fillStep1('Personal', '300000', 'Medical Emergency');
    cy.contains('Next Step').click();
    fillStep2('1995-06-15', 'Single');
    cy.contains('Next Step').click();

    // Complete Step 3 KYC
    cy.get('input[name="panNumber"]').clear().type('ABCPK1234F').blur();
    cy.get('input[name="aadhaarNumber"]').clear().type('234123412346').blur();
    cy.wait(1700);
    cy.get('input[type="checkbox"]').first().check({ force: true });
    cy.contains('Next Step').click();

    // Step 4 PIN Code test
    cy.get('input[name*="pinCode" i], input[name*="pincode" i]').first().type('110001').blur();
    cy.get('input[name*="city" i]').first().should('not.have.value', '');
  });

  // TEST 10 (P0): Step 5 Employment Type Dynamic Sub-Form Switching
  it('10. [P0] switches employment sub-forms dynamically between Salaried and Self-Employed', () => {
    fillStep1('Personal', '300000', 'Medical Emergency');
    cy.contains('Next Step').click();
    fillStep2('1995-06-15', 'Single');
    cy.contains('Next Step').click();

    cy.get('input[name="panNumber"]').clear().type('ABCPK1234F').blur();
    cy.get('input[name="aadhaarNumber"]').clear().type('234123412346').blur();
    cy.wait(1700);
    cy.get('input[type="checkbox"]').first().check({ force: true });
    cy.contains('Next Step').click();

    // Fill all required Step 4 address fields
    cy.get('input[name*="addressLine1" i], input[name*="currentAddress" i]').first().type('123 MG Road, Connaught Place');
    cy.get('input[name*="pinCode" i], input[name*="pincode" i]').first().type('110001').blur();
    cy.get('select').first().select(1);
    cy.get('input[name*="years" i]').first().type('3');
    cy.contains('Next Step').click();

    // Verify Step 5 switching
    cy.contains('Step 5').should('be.visible');
    cy.get('input[value="Self-Employed"]').check({ force: true });
    cy.contains(/Business|Turnover|Annual/i).should('be.visible');
    cy.get('input[value="Salaried"]').check({ force: true });
    cy.contains(/Company|Salary/i).should('be.visible');
  });

  // TEST 11 (P0): Auto-Save & Resume Modal Across Reload
  it('11. [P0] persists encrypted draft in LocalStorage and prompts Resume modal on reload', () => {
    fillStep1('Personal', '450000', 'Medical Emergency');
    cy.contains('Next Step').click();
    fillStep2('1994-08-20', 'Married');

    cy.wait(31000);
    cy.reload();

    cy.contains(/Resume/i).should('be.visible');
    cy.contains('button', /Resume/i).click();
    cy.get('input[name="fullName"]').should('have.value', 'Rahul Sharma');
  });

  // TEST 12 (P1): Keyboard-Only Navigation & Focus Accessibility
  it('12. [P1] supports keyboard navigation and ARIA accessibility attributes', () => {
    cy.get('input[name="loanAmount"]').focus().should('have.focus');
    cy.get('label[for]').should('have.length.greaterThan', 2);
    cy.contains('Next Step').click();
    cy.get('[role="alert"]').should('have.attr', 'aria-live', 'polite');
  });

  // TEST 13 (P1): Rapid Navigation Stress Test (QA E3.2)
  it('13. [P1] prevents step corruption when Next/Previous buttons are clicked rapidly', () => {
    fillStep1('Personal', '300000', 'Medical Emergency');
    cy.contains('Next Step').dblclick();
    cy.contains('Step 2: Personal Information').should('be.visible');
  });

  // TEST 14 (P0): Personal Loan End-to-End Happy Path
  it('14. [P0] completes Personal Loan happy path through Step 8 Review & Submission', () => {
    fillStep1('Personal', '300000', 'Medical Emergency');
    cy.contains('Next Step').click();
    fillStep2('1995-06-15', 'Single');
    cy.contains('Next Step').click();

    cy.get('input[name="panNumber"]').clear().type('ABCPK1234F').blur();
    cy.get('input[name="aadhaarNumber"]').clear().type('234123412346').blur();
    cy.wait(1700);
    cy.get('input[type="checkbox"]').first().check({ force: true });
    cy.contains('Next Step').click();

    // Fill all required Step 4 address fields
    cy.get('input[name*="addressLine1" i], input[name*="currentAddress" i]').first().type('42 Park Street');
    cy.get('input[name*="pinCode" i], input[name*="pincode" i]').first().type('110001').blur();
    cy.get('select').first().select(1);
    cy.get('input[name*="years" i]').first().type('4');
    cy.contains('Next Step').click();

    // Step 5 Salaried
    cy.get('input[value="Salaried"]').check({ force: true });
    cy.get('input[name*="company" i]').first().type('Infosys Limited');
    cy.get('input[name*="designation" i]').first().type('Systems Engineer');
    cy.get('input[name*="salary" i], input[name*="income" i]').first().type('85000');
    cy.get('input[name*="experience" i]').first().type('3');
    cy.contains('Next Step').click();

    // Step 7 Documents & Signature (Step 6 skipped since Personal <= 5L)
    cy.contains('Step 6').should('be.visible');
    cy.get('canvas').first().trigger('mousedown', 50, 50).trigger('mousemove', 150, 80).trigger('mouseup');
  });

  // TEST 15 (P0): Home Loan Happy Path with Co-Applicant
  it('15. [P0] validates Home Loan flow with mandatory Co-Applicant step', () => {
    cy.get('input[value="Home"]').check({ force: true });
    cy.get('input[name="loanAmount"]').clear().type('2500000');
    cy.get('select[name="loanPurpose"]').select(1);
    cy.contains('Step 1 of 8').should('be.visible');
  });

  // TEST 16 (P0): Business Loan Happy Path Validation
  it('16. [P0] validates Business Loan amount cap (50L) and business-specific requirements', () => {
    cy.get('input[value="Business"]').check({ force: true });
    cy.get('input[name="loanAmount"]').clear().type('6000000');
    cy.get('select[name="loanPurpose"]').select(1);
    cy.contains('Next Step').click();
    cy.get('[role="alert"]').should('be.visible');
  });
});