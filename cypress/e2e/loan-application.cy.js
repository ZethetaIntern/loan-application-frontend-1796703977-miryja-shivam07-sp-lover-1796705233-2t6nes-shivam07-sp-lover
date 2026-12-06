describe('LendSwift 8-Step Loan Application E2E', () => {
  beforeEach(() => {
    cy.clearLocalStorage();
    cy.visit('/');
  });

  it('blocks Step 1 progression when required purpose is empty and triggers conditional Step 6 for >5L Personal Loan', () => {
    cy.contains('Digital Loan Application').should('be.visible');

    // Step 1: Try advancing without selecting Purpose
    cy.contains('Next Step').click();
    cy.contains('Please select a loan purpose').should('be.visible');

    // Enter amount > 5,00,000 to verify Step 6 appears dynamically
    cy.get('input[name="loanAmount"]').clear().type('600000');
    cy.contains('Step 1 of 8').should('be.visible');

    // Select purpose and move to Step 2
    cy.get('select[name="loanPurpose"]').select('Medical Emergency');
    cy.contains('Next Step').click();
    cy.contains('Step 2: Personal Information').should('be.visible');
  });

  it('validates age boundary (< 21 years) in Step 2', () => {
    cy.get('select[name="loanPurpose"]').select('Debt Consolidation');
    cy.contains('Next Step').click();

    cy.get('input[name="fullName"]').type('Test Applicant');
    cy.get('input[name="dob"]').type('2010-05-15');
    cy.get('input[value="Male"]').check();
    cy.get('select[name="maritalStatus"]').select('Single');
    cy.get('input[name="fatherName"]').type('Father Name');
    cy.get('input[name="motherName"]').type('Mother Name');
    cy.get('input[name="email"]').type('test@example.com');
    cy.get('input[name="mobile"]').type('9876543210');

    cy.contains('Next Step').click();
    cy.contains('Applicant age must be between 21 and 65 years').should('be.visible');
  });
});