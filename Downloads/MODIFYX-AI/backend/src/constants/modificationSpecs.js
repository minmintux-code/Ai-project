export const MODIFICATION_DOMAINS = [
  'alloys',
  'tyres',
  'brakeCalipers',
  'sideSkirts',
  'spoilers',
  'bumpers',
  'headlights',
  'fogLights',
  'roof',
  'suspension',
  'groundClearance',
  'paint',
  'interior',
];

export const MODIFICATION_CATALOG = {
  alloys: {
    styles: ['stock', 'multi_spoke', 'mesh', 'twin_five_spoke', 'deep_dish', 'forged_monoblock', 'aero_disc'],
    finishes: ['gloss_silver', 'brushed_silver', 'gunmetal', 'matte_black', 'bronze', 'machined_face'],
    diameterRangeInches: { min: 13, max: 24 },
  },
  tyres: {
    profiles: ['stock', 'touring', 'performance_summer', 'semi_slick', 'all_terrain', 'mud_terrain'],
    maxSafeDiameterDeltaPct: 3,
  },
  brakeCalipers: {
    kitTypes: ['stock', 'painted_oem', 'big_brake_kit_homologated', 'aftermarket_unverified'],
    finishes: ['stock', 'gloss', 'matte', 'anodized'],
  },
  sideSkirts: {
    styles: ['stock', 'oem_plus_lip', 'carbon_blade', 'widebody_extension'],
    materials: ['oem_abs', 'carbon_fiber', 'fiberglass', 'polyurethane'],
  },
  spoilers: {
    types: ['none', 'lip_spoiler', 'ducktail', 'oem_wing', 'gt_wing'],
    materials: ['oem_abs', 'carbon_fiber', 'aluminum', 'fiberglass'],
  },
  bumpers: {
    frontStyles: ['stock', 'oem_sport', 'aero_lip_splitter', 'widebody_custom', 'offroad_steel'],
    rearStyles: ['stock', 'oem_sport', 'carbon_diffuser', 'widebody_custom', 'offroad_steel'],
    materials: ['oem_abs', 'polyurethane', 'carbon_fiber', 'fiberglass', 'steel'],
  },
  headlights: {
    types: ['stock', 'projector_halogen', 'oem_led', 'aftermarket_led_homologated', 'aftermarket_hid_unhomologated'],
    tintLevels: ['none', 'light_smoke', 'dark_smoke'],
    allowedColors: ['white', 'warm_white', 'selective_yellow', 'ice_blue', 'red', 'blue', 'green'],
  },
  fogLights: {
    colors: ['none', 'white', 'selective_yellow', 'amber', 'blue', 'red', 'strobe'],
    housingTypes: ['oem_bumper_recessed', 'auxiliary_covered', 'auxiliary_uncovered_lightbar'],
  },
  roof: {
    modificationTypes: ['stock', 'vinyl_wrap', 'ppf_gloss', 'carbon_skin', 'aftermarket_sunroof_cut', 'roof_rack_oem'],
    finishes: ['stock', 'gloss', 'satin', 'matte', 'carbon_weave'],
  },
  suspension: {
    types: ['stock', 'oem_sport_springs', 'lowering_springs', 'coilovers', 'air_suspension', 'lift_kit'],
  },
  groundClearance: {
    recommendedMinMmIndia: 120,
    absoluteFloorMm: 60,
    absoluteCeilingMm: 450,
  },
  paint: {
    finishTypes: ['stock', 'gloss', 'metallic', 'matte', 'satin', 'chrome', 'color_shift'],
    legalMinFrontWindshieldVltPct: 70,
    legalMinSideWindowVltPct: 50,
  },
  interior: {
    upholsteryMaterials: ['stock', 'nappa_leather', 'alcantara', 'leatherette', 'fabric', 'carbon_trim'],
  },
};
