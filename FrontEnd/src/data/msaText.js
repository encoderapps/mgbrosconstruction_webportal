/** Master Subcontract Agreement text — shared by the on-screen view and the generated PDF. */
export const MSA_TITLE = 'MASTER SUBCONTRACT AGREEMENT';

export const msaIntro = (companyName) =>
  `This master subcontract agreement (the "Master Subcontract" or "Subcontract") is executed on the date last written below, by and between MG Bros Construction, Inc. (the "Contractor") and ${companyName} (the "Subcontractor," and together with Contractor, the "Parties"). In consideration of the terms and conditions provided below, the Parties agree as follows:`;

export const MSA_SECTIONS = [
  ['Use of Master Subcontract.', 'This master subcontract agreement may be referenced in one or more purchase orders (a "Purchase Order" or "Purchase Orders") issued by MG Bros Construction, Inc. to the Subcontractor on a project-by-project basis. Each such Purchase Order shall identify the "Project" and the "Owner," describe the Subcontractor\'s scope of work (the "Scope of Work" or "Work"), and specify the "Subcontract Price."'],
  ['Incorporation by Purchase Order Reference.', 'When this Subcontract is referenced in a Purchase Order, or when reference is made in a Purchase Order to the "subcontract," the "agreement between MG and the subcontractor" or any similar reference, then this Subcontract and the respective Contract Documents, if any, are thereby incorporated by reference into such Purchase Order.'],
  ['Contract Documents.', 'The Contract Documents identified in a Purchase Order may include, without limitation, the Project Manual; the Drawings; the Specifications; the General and Supplemental Conditions; all Addenda; the Contractor\'s Bid Submittal or Proposal to Owner, as applicable; the General Contract between the Owner and Contractor; and all Change Orders and Construction Change Directives executed by Owner and Contractor.'],
  ['Insurance.', 'Subcontractor shall maintain, at its own expense, the insurance coverages required by Contractor, including General Liability, Workers\' Compensation and Auto Liability, and shall keep current certificates on file through the Subcontractor Portal at all times.'],
  ['Payment.', 'Contractor shall pay Subcontractor for Work satisfactorily performed in accordance with the applicable Purchase Order, subject to receipt of a proper invoice submitted through the Subcontractor Portal.'],
];
