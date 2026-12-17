/** Picklist values used by the forms (Salesforce restricted picklists — values must match exactly). */

// Salesforce "Tax Classification" restricted picklist (same as the mobile app).
export const TAX_CLASSIFICATIONS = ['LLC', 'Corporation'];

// Salesforce standard Contact "Salutation" values.
export const SALUTATIONS = ['Mr.', 'Ms.', 'Mrs.', 'Dr.', 'Prof.', 'Mx.'];

// Fallback for the "Service" multi-select when GET /serviceitems is unavailable.
export const SERVICE_OPTIONS_FALLBACK = [
  'Appliances', 'Architect Fee', 'Asphalt', 'Cabinets Hardware Allowance', 'Cabinets and Vanity Allowance',
  'Cabinets and Vanity Installation', 'Carpet Allowance', 'Countertop Allowance', 'Demo', 'Door Hardware Allowance',
  'Drywall', 'Electrical', 'Excavation & Concrete', 'Exterior Door Allowance', 'Finish Carpentry', 'Framing',
  'Garage Doors', 'General Conditions', 'Glazing and Mirror Allowance', 'Gutters and Downspouts', 'HVAC',
  'Hardwood Flooring', 'Insulation', 'Interior Door Allowance', 'LVT Flooring', 'Landscape Allowance',
  'Light Fixtures Allowance',
];
