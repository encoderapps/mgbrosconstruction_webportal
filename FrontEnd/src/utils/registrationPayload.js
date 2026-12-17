import { stripDataUrl } from './file';
import { buildMsaPdfBase64 } from './msaPdf';

const today = () => new Date().toISOString().slice(0, 10);
const digits = (v) => String(v ?? '').replace(/\D/g, '');
const fileType = 'Internal';
const safeName = (s) => String(s || 'Company').trim().replace(/[^\w]+/g, '_').replace(/^_|_$/g, '');

/** Maps the registration wizard state → Salesforce `subcontractorregistration` request body. */
export async function buildRegistrationPayload(data, password) {
  const { identity, company, documents, agreement } = data;
  const { gl, wc, w9 } = documents;
  const signedDate = today();

  const msaBase64Data = await buildMsaPdfBase64({
    companyName: company.company,
    signerName: agreement.signerName,
    title: agreement.title,
    signature: agreement.signature,
    initials: agreement.initials,
    signedDate,
  });

  return {
    // Step 1 — Identity
    firstName: identity.firstName.trim(),
    lastName: identity.lastName.trim(),
    phone: digits(identity.phone),
    email: identity.email.trim(),
    homeAddress: identity.address.trim(),

    // Step 2 — Company
    companyName: company.company.trim(),
    companyAddress: company.address.trim(),
    yearsOfExperience: String(company.years),
    // Salesforce multi-select picklist: values joined with ';'
    service: (Array.isArray(company.service) ? company.service : String(company.service).split(/[,;]/)).map((s) => s.trim()).filter(Boolean).join(';'),
    numberOfEmployees: String(company.employees),

    // Step 4 — W-9
    // Field names from the Postman example…
    federalTaxClassification: w9.taxClassification,
    taxIdentificationNumber: w9.tin.trim(),
    // …and the ones the mobile app sends (Apex ignores the pair it doesn't use).
    taxClassification: w9.taxClassification,
    taxId: w9.tin.trim(),
    w9SignedDate: w9.signedDate,
    w9FileName: w9.fileName,
    w9FileType: fileType,
    w9Base64Data: w9.base64,

    // Step 4 — General Liability
    glInsuranceCompanyName: gl.insuranceCompany.trim(),
    glPolicyNumber: gl.policyNumber.trim(),
    glEffectiveDate: gl.effectiveDate,
    glExpirationDate: gl.expirationDate,
    glAdditionalInsured: Boolean(gl.additionalInsured),
    glFileName: gl.fileName,
    glFileType: fileType,
    glBase64Data: gl.base64,

    // Step 4 — Workers' Comp
    wcInsuranceCompanyName: wc.insuranceCompany.trim(),
    wcPolicyNumber: wc.policyNumber.trim(),
    wcEffectiveDate: wc.effectiveDate,
    wcExpirationDate: wc.expirationDate,
    wcFileName: wc.fileName,
    wcFileType: fileType,
    wcBase64Data: wc.base64,

    // Step 6 — Password
    password,
    confirmPassword: password,

    // Step 5 — Master Subcontract Agreement
    subcontractorFullName: agreement.signerName.trim(),
    signatureBase64Data: stripDataUrl(agreement.signature),
    signatureInitialsBase64Data: stripDataUrl(agreement.initials),
    msaFileName: `MSA_${safeName(company.company)}.pdf`,
    msaSignedDate: signedDate,
    msaFileType: fileType,
    msaDescription: `Master Subcontract Agreement signed by ${agreement.signerName.trim()} (${agreement.title.trim()}) via the Subcontractor Portal`,
    msaBase64Data,
  };
}
