export const COMPLIANCE_STATUS = {
  COMPLIANT_WITH_CONDITIONS: 'COMPLIANT_WITH_CONDITIONS',
  REQUIRES_RTO_APPROVAL: 'REQUIRES_RTO_APPROVAL',
  NON_COMPLIANT: 'NON_COMPLIANT',
};

export const CHECK_SEVERITY = {
  PASS: 'PASS',
  CONDITIONAL: 'CONDITIONAL',
  RTO_APPROVAL_REQUIRED: 'RTO_APPROVAL_REQUIRED',
  FAIL: 'FAIL',
};

export const INDIAN_LEGAL_DISCLAIMER =
  'Automated regulatory guidance based on the Motor Vehicles Act, 1988 (Section 52), Supreme Court rulings on structural alterations and tinting, and Central Motor Vehicles Rules (CMVR), 1989. This assessment is informational only and does NOT constitute official RTO endorsement, ARAI/ICAT certification, or legal approval.';

export const INDIAN_COMPLIANCE_RULES = [
  {
    id: 'IND-MV52-PAINT',
    domain: 'paint',
    provision: 'Motor Vehicles Act, 1988 — Section 52 & State RTO RC Endorsement',
    title: 'Exterior Color & Finish Endorsement',
    summary:
      'Changing vehicle body color from the Registration Certificate (RC) entry requires prior RTO permission and RC endorsement. Non-reflective matte/chrome wraps may attract state inspection scrutiny.',
  },
  {
    id: 'IND-CMVR100-TINT',
    domain: 'paint',
    provision: 'CMVR 1989 — Rule 100 & Supreme Court (Avishek Goenka v. Union of India, 2012)',
    title: 'Windshield & Side Window Glazing VLT',
    summary:
      'Safety glass must maintain >= 70% VLT on front/rear windshields and >= 50% VLT on side windows. Aftermarket sun-control tint films are strictly prohibited on public roads.',
  },
  {
    id: 'IND-CMVR94-TYRES',
    domain: 'tyres',
    provision: 'MV Act Section 52 & CMVR Rule 94 / Rule 95',
    title: 'Tyre Circumference & Wheel Arch Coverage',
    summary:
      'Tyres and alloys must remain within OEM-approved rolling diameter tolerances (typically <= +/-3%) and must not protrude beyond fender wheel arches.',
  },
  {
    id: 'IND-MV52-SUSPENSION',
    domain: 'suspension',
    provision: 'MV Act Section 52 & Supreme Court (RTO v. K. Jayachandra, 2019)',
    title: 'Suspension Geometry & Ground Clearance',
    summary:
      'Altering OEM suspension height, chassis geometry, or reducing ground clearance below safe homologated thresholds violates Section 52 unless type-approved.',
  },
  {
    id: 'IND-MORTH-BULLBAR',
    domain: 'bumpers',
    provision: 'MV Act Section 52 & MoRTH Advisory (Dec 2017)',
    title: 'Bumpers, Crash Guards & Body Projections',
    summary:
      'Metallic bullbars/crash guards are prohibited due to pedestrian impact and airbag deployment risks. Bumpers exceeding OEM vehicle dimensions require homologation.',
  },
  {
    id: 'IND-CMVR102-LIGHTING',
    domain: 'headlights',
    provision: 'CMVR 1989 — Rules 102, 104, 105, 106, 108 & AIS-008/010',
    title: 'Headlights, Fog Lights & Beam Color',
    summary:
      'Only homologated white or selective yellow beams are permitted. Red, blue, green, strobe, smoked lenses, or high-glare unhomologated HID/LED retrofits are illegal.',
  },
  {
    id: 'IND-MV52-AERO',
    domain: 'spoilers',
    provision: 'MV Act Section 52 & CMVR Rule 93 (Overall Dimensions)',
    title: 'Spoilers, Side Skirts & Exterior Projections',
    summary:
      'Aerodynamic accessories must stay within overall homologated width/length, avoid sharp pedestrian hazards, and keep rear visibility & third brake lamps unobstructed.',
  },
  {
    id: 'IND-MV52-ROOF',
    domain: 'roof',
    provision: 'MV Act Section 52 (Structural Body Integrity)',
    title: 'Roof Structure & Sunroof Retrofits',
    summary:
      'Cutting structural roof sheet metal for aftermarket sunroof installation alters body shell integrity and is non-compliant; removable vinyl/roof wrap follows color endorsement rules.',
  },
  {
    id: 'IND-AIS-BRAKES-INTERIOR',
    domain: 'interior',
    provision: 'MV Act Section 52 & CMVR Safety Restraint Provisions',
    title: 'Braking System & Interior Safety Restraints',
    summary:
      'Cosmetic caliper painting or upholstery swaps that preserve OEM hydraulics, airbags, seatbelts, and seating capacity are compliant; removing airbags or changing seat capacity violates Section 52.',
  },
];
