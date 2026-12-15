export const NAV_LINKS = [
  { label: '360° Capture', href: '#capture' },
  { label: 'AI Studio', href: '#ai-customization' },
  { label: 'Compliance', href: '#compliance' },
  { label: 'Architecture', href: '#architecture' },
];

export const HERO_SPECS = [
  { label: 'CAPTURE COVERAGE', value: '360° Orbital' },
  { label: 'RENDER FIDELITY', value: 'Multi-Angle Mesh' },
  { label: 'REGULATION CHECK', value: 'Pre-Build Guard' },
];

export const PIPELINE_STEPS = [
  {
    step: '01',
    title: '360° Vehicle Capture',
    summary: 'Guided multi-angle exterior sweep with geometry and reflection alignment.',
    href: '#capture',
  },
  {
    step: '02',
    title: 'AI Customization',
    summary: 'Non-destructive layered aero, finishes, wheels, and stance previews.',
    href: '#ai-customization',
  },
  {
    step: '03',
    title: 'Legal Compliance',
    summary: 'Automated street-legal tolerance checks against regional vehicle codes.',
    href: '#compliance',
  },
];

export const CAPTURE_HIGHLIGHTS = [
  {
    code: 'CAP-01',
    title: 'Guided Orbital Sweep',
    description:
      'Structured azimuth and elevation cues keep wheel arches, aero splitters, and roofline silhouettes locked across a complete 360-degree pass.',
  },
  {
    code: 'CAP-02',
    title: 'Surface & Lighting Normalization',
    description:
      'Separates ambient reflections from base bodywork paint so metallic silver, satin graphite, and forged carbon finishes render consistently.',
  },
  {
    code: 'CAP-03',
    title: 'Perspective & Scale Calibration',
    description:
      'Establishes real-world wheelbase and ride-height reference planes before any aftermarket body kit or wheel offset changes are applied.',
  },
];

export const CAPTURE_ANGLES = [
  { angle: '000°', zone: 'Front Fascia & Splitter' },
  { angle: '045°', zone: 'Front Three-Quarter Aero' },
  { angle: '090°', zone: 'Side Skirt & Stance Profile' },
  { angle: '135°', zone: 'Rear Quarter & Fender Flare' },
  { angle: '180°', zone: 'Diffuser & Exhaust Layout' },
  { angle: '270°', zone: 'Opposite Side Symmetry' },
];

export const AI_CUSTOMIZATION_LAYERS = [
  {
    id: 'paint',
    tag: 'LAYER 01',
    title: 'Bespoke Finishes & Liveries',
    description:
      'Preview metallic charcoal, matte graphite, racing orange accents, and clear-coat gloss variations with physically consistent specular highlights.',
    specs: ['Metallic / Satin / Gloss', 'Trim & Caliper Accents', 'Zero Body-Line Warp'],
  },
  {
    id: 'aero',
    tag: 'LAYER 02',
    title: 'Widebody & Carbon Aero',
    description:
      'Evaluate front splitters, vented fenders, side skirts, ducktail spoilers, and rear diffusers tailored around factory panel gaps and mounting lines.',
    specs: ['Front Splitter & Canards', 'Forged Carbon Weave', 'Rear Diffuser Geometry'],
  },
  {
    id: 'wheels',
    tag: 'LAYER 03',
    title: 'Forged Wheels & Stance',
    description:
      'Inspect multi-spoke alloy profiles, brake caliper clearance, tire sidewall ratios, and lowered suspension geometry from every orbit angle.',
    specs: ['Diameter & Offset Fitment', 'Caliper Color Matching', 'Camber & Drop Alignment'],
  },
  {
    id: 'lighting',
    tag: 'LAYER 04',
    title: 'Environment & Studio Relighting',
    description:
      'Review finished configurations under calibrated dark-studio rim lighting, dusk reflections, or road-surface contrast before fabrication.',
    specs: ['Cyclorama Softbox', 'Shadow Continuity', '360° Turntable Parity'],
  },
];

export const COMPLIANCE_CHECKS = [
  {
    code: 'REG-CLEARANCE',
    category: 'Ride Height & Splitter Clearance',
    standard: 'Minimum ground clearance & approach angle thresholds',
    scope: 'Front lip, side skirts, coilover drop limits',
  },
  {
    code: 'REG-TRACK',
    category: 'Wheel Poke & Fender Coverage',
    standard: 'Tire tread coverage within vertical wheel-arch envelope',
    scope: 'Wheel offset, widebody flares, spacer tolerances',
  },
  {
    code: 'REG-TINT',
    category: 'Glazing & Visible Light Transmission',
    standard: 'Regional front windshield & side glass VLT compliance',
    scope: 'Windshield strip, front cabin glass, rear privacy glass',
  },
  {
    code: 'REG-LIGHT',
    category: 'Auxiliary Lighting & Reflectors',
    standard: 'Approved beam color temperatures & side marker visibility',
    scope: 'DRL tinting, taillight smoke opacity, reflector retention',
  },
];

export const MODULE_ROADMAP = [
  {
    id: 'foundation',
    phase: 'PHASE 00',
    title: 'Frontend Foundation & Design System',
    status: 'Active',
    description: 'Dark charcoal, graphite, metallic silver, and racing orange UI architecture with responsive layout and motion system.',
    targetSection: '#hero',
  },
  {
    id: 'capture',
    phase: 'MODULE 01',
    title: '360° Vehicle Capture Studio',
    status: 'Scheduled',
    description: 'Dedicated multi-angle intake workflow, camera guidance HUD, and asset staging pipeline.',
    targetSection: '#capture',
  },
  {
    id: 'ai-studio',
    phase: 'MODULE 02',
    title: 'AI Modification Studio',
    status: 'Scheduled',
    description: 'Interactive part layering, finish controls, and 360-degree render viewport.',
    targetSection: '#ai-customization',
  },
  {
    id: 'compliance',
    phase: 'MODULE 03',
    title: 'Legal Compliance Engine',
    status: 'Scheduled',
    description: 'Jurisdiction ruleset selector and real-time build validation telemetry.',
    targetSection: '#compliance',
  },
];
