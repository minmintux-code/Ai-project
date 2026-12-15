import { INDIAN_LEGAL_DISCLAIMER, INDIAN_COMPLIANCE_RULES } from '../constants/indianComplianceRules.js';
import { MODIFICATION_CATALOG } from '../constants/modificationSpecs.js';

function createCheck({
  ruleId,
  domain,
  provision,
  title,
  status,
  observed,
  rationale,
  recommendation,
}) {
  return {
    ruleId,
    domain,
    provision,
    title,
    status,
    observed,
    rationale,
    recommendation,
  };
}

export function evaluateIndianCompliance(vehicle = {}, modifications = {}) {
  const checks = [];

  const paint = modifications.paint || {};
  const tyres = modifications.tyres || {};
  const alloys = modifications.alloys || {};
  const suspension = modifications.suspension || {};
  const groundClearance = modifications.groundClearance || {};
  const bumpers = modifications.bumpers || {};
  const spoilers = modifications.spoilers || {};
  const sideSkirts = modifications.sideSkirts || {};
  const headlights = modifications.headlights || {};
  const fogLights = modifications.fogLights || {};
  const roof = modifications.roof || {};
  const brakeCalipers = modifications.brakeCalipers || {};
  const interior = modifications.interior || {};

  // 1. Paint & Exterior Color (MV Act Sec 52)
  if (paint.finishType === 'chrome') {
    checks.push(
      createCheck({
        ruleId: 'IND-MV52-PAINT',
        domain: 'paint',
        provision: 'MV Act 1988 Section 52 & CMVR Safety Standards',
        title: 'Mirror / Chrome Reflective Finish',
        status: 'FAIL',
        observed: `Finish: ${paint.finishType}, Color: ${paint.primaryColorName || 'Custom'}`,
        rationale:
          'Highly reflective chrome body wraps create hazardous glare for oncoming motorists and are generally rejected during RTO inspection.',
        recommendation: 'Use OEM gloss, metallic, or non-reflective satin/matte paint finishes with RTO endorsement if changing color.',
      })
    );
  } else if (
    (paint.finishType && paint.finishType !== 'stock' && paint.matchesRcColor === false) ||
    (paint.wrapFilm && paint.matchesRcColor === false)
  ) {
    checks.push(
      createCheck({
        ruleId: 'IND-MV52-PAINT',
        domain: 'paint',
        provision: 'MV Act 1988 Section 52 — RC Color Endorsement',
        title: 'Vehicle Exterior Color Change',
        status: 'RTO_APPROVAL_REQUIRED',
        observed: `Color: ${paint.primaryColorName || paint.primaryColorHex}, RC Match: false`,
        rationale:
          'Changing exterior body color from the Registration Certificate (RC) specification requires prior permission from the registering RTO and RC update.',
        recommendation:
          'Submit Form NAMV / written application to your jurisdictional RTO before repainting or wrapping in a non-RC color.',
      })
    );
  } else {
    checks.push(
      createCheck({
        ruleId: 'IND-MV52-PAINT',
        domain: 'paint',
        provision: 'MV Act 1988 Section 52',
        title: 'Exterior Color & Finish',
        status: 'PASS',
        observed: `Finish: ${paint.finishType || 'stock'}, Matches RC: ${paint.matchesRcColor !== false}`,
        rationale: 'Exterior paint matches existing RC color registration without reflective glare hazards.',
        recommendation: 'Retain matching color code on RC records.',
      })
    );
  }

  // 2. Window Glazing & Tint (CMVR Rule 100 & SC 2012)
  const frontVlt = paint.windowTintFrontVltPct ?? 75;
  const sideVlt = paint.windowTintSideVltPct ?? 60;
  if (
    paint.aftermarketTintFilm === true ||
    frontVlt < MODIFICATION_CATALOG.paint.legalMinFrontWindshieldVltPct ||
    sideVlt < MODIFICATION_CATALOG.paint.legalMinSideWindowVltPct
  ) {
    checks.push(
      createCheck({
        ruleId: 'IND-CMVR100-TINT',
        domain: 'paint',
        provision: 'CMVR 1989 Rule 100 & Supreme Court (Avishek Goenka, 2012)',
        title: 'Window Glazing & Sun-Control Tint',
        status: 'FAIL',
        observed: `Aftermarket Film: ${Boolean(paint.aftermarketTintFilm)}, Front VLT: ${frontVlt}%, Side VLT: ${sideVlt}%`,
        rationale:
          'Indian law mandates >= 70% VLT on front/rear windshields, >= 50% VLT on side windows, and strictly bans aftermarket tint films.',
        recommendation:
          'Remove aftermarket tint film and keep OEM safety glass at >= 70% front/rear VLT and >= 50% side VLT.',
      })
    );
  } else {
    checks.push(
      createCheck({
        ruleId: 'IND-CMVR100-TINT',
        domain: 'paint',
        provision: 'CMVR 1989 Rule 100',
        title: 'Window Glazing Transparency',
        status: 'PASS',
        observed: `Front VLT: ${frontVlt}%, Side VLT: ${sideVlt}%, Aftermarket Film: false`,
        rationale: 'Meets statutory >= 70% windshield and >= 50% side window visual light transmission limits.',
        recommendation: 'Use only factory-tinted safety glass conforming to IS 2553.',
      })
    );
  }

  // 3. Alloys & Tyres (CMVR Rule 94 & Sec 52)
  const diameterDelta = Math.abs(tyres.overallDiameterDeltaPct ?? 0);
  const tyreProtrusion = tyres.protrusionMm ?? 0;
  if (tyreProtrusion > 0 || diameterDelta > MODIFICATION_CATALOG.tyres.maxSafeDiameterDeltaPct) {
    checks.push(
      createCheck({
        ruleId: 'IND-CMVR94-TYRES',
        domain: 'tyres',
        provision: 'MV Act Section 52 & CMVR Rule 94 / Rule 95',
        title: 'Tyre Outer Diameter & Fender Coverage',
        status: 'FAIL',
        observed: `Diameter delta: ${diameterDelta}%, Fender protrusion: ${tyreProtrusion} mm, Alloy: ${alloys.diameterInches || 17}"`,
        rationale:
          'Tyres protruding past fender arches or exceeding +/-3% rolling diameter variance breach OEM homologation, ABS/speedometer calibration, and splash-guard rules.',
        recommendation:
          'Select wheel offset and tyre profile keeping tread strictly inside wheel arches and rolling diameter within +/-3% of OEM.',
      })
    );
  } else if (alloys.style && alloys.style !== 'stock') {
    checks.push(
      createCheck({
        ruleId: 'IND-CMVR94-TYRES',
        domain: 'alloys',
        provision: 'CMVR Rule 94 & OEM Variant Homologation',
        title: 'Aftermarket Alloy Wheel Fitment',
        status: 'CONDITIONAL',
        observed: `Alloy: ${alloys.diameterInches || 17}" ${alloys.style}, Diameter delta: ${diameterDelta}%`,
        rationale:
          'Replacing rims within OEM variant sizing and fender envelope is generally permitted provided load/speed ratings and ABS clearances remain intact.',
        recommendation: 'Ensure wheels/tyres match or exceed vehicle OEM load and speed index.',
      })
    );
  } else {
    checks.push(
      createCheck({
        ruleId: 'IND-CMVR94-TYRES',
        domain: 'tyres',
        provision: 'CMVR Rule 94',
        title: 'Wheels & Tyres Specification',
        status: 'PASS',
        observed: 'OEM wheel/tyre envelope preserved',
        rationale: 'Wheels and tyres remain within factory-homologated parameters.',
        recommendation: 'Maintain OEM recommended tyre pressure and load rating.',
      })
    );
  }

  // 4. Suspension & Ground Clearance (MV Act Sec 52 & SC 2019)
  const stockClearance = groundClearance.stockMm ?? vehicle.stockGroundClearanceMm ?? 155;
  const targetClearance = groundClearance.targetMm ?? stockClearance;
  const dropMm = suspension.dropMm ?? Math.max(0, stockClearance - targetClearance);
  const liftMm = suspension.liftMm ?? Math.max(0, targetClearance - stockClearance);

  if (
    targetClearance < MODIFICATION_CATALOG.groundClearance.recommendedMinMmIndia ||
    dropMm > 25 ||
    liftMm > 25 ||
    ['air_suspension', 'lift_kit'].includes(suspension.type)
  ) {
    checks.push(
      createCheck({
        ruleId: 'IND-MV52-SUSPENSION',
        domain: 'suspension',
        provision: 'MV Act Section 52 & Supreme Court (RTO v. K. Jayachandra, 2019)',
        title: 'Suspension Architecture & Ground Clearance',
        status: 'FAIL',
        observed: `Type: ${suspension.type || 'stock'}, Target clearance: ${targetClearance} mm (drop ${dropMm} mm / lift ${liftMm} mm)`,
        rationale:
          'Altering OEM suspension geometry, installing air-ride/lift kits, or dropping clearance below 120 mm violates Section 52 structural homologation rules.',
        recommendation:
          'Maintain OEM suspension geometry and keep ground clearance within manufacturer tolerances (>= 120 mm recommended for Indian roads).',
      })
    );
  } else if (suspension.type && suspension.type !== 'stock') {
    checks.push(
      createCheck({
        ruleId: 'IND-MV52-SUSPENSION',
        domain: 'groundClearance',
        provision: 'MV Act Section 52',
        title: 'Mild Suspension Adjustment',
        status: 'CONDITIONAL',
        observed: `Type: ${suspension.type}, Target clearance: ${targetClearance} mm`,
        rationale:
          'Minor OEM-sport-grade damping upgrades retaining stock ride height envelope avoid structural dimension violation, though non-OEM coilovers can attract scrutiny.',
        recommendation: 'Retain ARAI-approved spring specifications and avoid lowering beyond OEM sport trim.',
      })
    );
  } else {
    checks.push(
      createCheck({
        ruleId: 'IND-MV52-SUSPENSION',
        domain: 'suspension',
        provision: 'MV Act Section 52',
        title: 'Suspension & Ground Clearance',
        status: 'PASS',
        observed: `Stock suspension (${targetClearance} mm clearance)`,
        rationale: 'Preserves original homologated suspension geometry and clearance.',
        recommendation: 'None required.',
      })
    );
  }

  // 5. Bumpers & Crash Guards (MoRTH 2017 Advisory & Sec 52)
  if (
    bumpers.hasMetallicBullbar === true ||
    bumpers.exceedsOemDimensions === true ||
    bumpers.frontStyle === 'offroad_steel' ||
    bumpers.rearStyle === 'offroad_steel'
  ) {
    checks.push(
      createCheck({
        ruleId: 'IND-MORTH-BULLBAR',
        domain: 'bumpers',
        provision: 'MV Act Section 52 & MoRTH Advisory (Dec 2017)',
        title: 'Bumpers & Metallic Bullbars',
        status: 'FAIL',
        observed: `Bullbar: ${Boolean(bumpers.hasMetallicBullbar)}, Front: ${bumpers.frontStyle || 'stock'}, Exceeds OEM dims: ${Boolean(bumpers.exceedsOemDimensions)}`,
        rationale:
          'Metallic bullbars/crash guards and oversized steel bumpers are prohibited on Indian public roads as they impair pedestrian crash safety and airbag sensors.',
        recommendation:
          'Remove metallic bullbars/steel bumpers and keep front/rear bumpers within OEM vehicle dimensions.',
      })
    );
  } else {
    checks.push(
      createCheck({
        ruleId: 'IND-MORTH-BULLBAR',
        domain: 'bumpers',
        provision: 'MV Act Section 52',
        title: 'Bumper Envelope & Pedestrian Safety',
        status: bumpers.frontStyle !== 'stock' || bumpers.rearStyle !== 'stock' ? 'CONDITIONAL' : 'PASS',
        observed: `Front: ${bumpers.frontStyle || 'stock'}, Rear: ${bumpers.rearStyle || 'stock'}`,
        rationale: 'No metallic bullbars or dimension-extending crash structures configured.',
        recommendation: 'Ensure aftermarket aero lips do not alter overall length/approach safety.',
      })
    );
  }

  // 6. Spoilers & Side Skirts (MV Act Sec 52 & CMVR Rule 93)
  if (
    spoilers.widthExceedsBody === true ||
    (spoilers.heightMm ?? 0) > 150 ||
    (sideSkirts.protrusionMm ?? 0) > 30
  ) {
    checks.push(
      createCheck({
        ruleId: 'IND-MV52-AERO',
        domain: 'spoilers',
        provision: 'MV Act Section 52 & CMVR Rule 93 (Overall Dimensions)',
        title: 'Aero Wings, Spoilers & Side Skirt Projections',
        status: 'FAIL',
        observed: `Spoiler height: ${spoilers.heightMm || 0} mm, Exceeds body width: ${Boolean(spoilers.widthExceedsBody)}, Skirt protrusion: ${sideSkirts.protrusionMm || 0} mm`,
        rationale:
          'High-mount wings exceeding body width/height limits or protruding side blades violate CMVR overall dimension caps and pedestrian projection rules.',
        recommendation:
          'Use flush lip/ducktail spoilers within body width and non-protruding OEM-profile side skirts.',
      })
    );
  } else {
    checks.push(
      createCheck({
        ruleId: 'IND-MV52-AERO',
        domain: 'sideSkirts',
        provision: 'CMVR Rule 93',
        title: 'Aerodynamic Body Add-ons',
        status: spoilers.enabled || sideSkirts.enabled ? 'CONDITIONAL' : 'PASS',
        observed: `Spoiler: ${spoilers.enabled ? spoilers.type : 'none'}, Side Skirts: ${sideSkirts.enabled ? sideSkirts.style : 'stock'}`,
        rationale: 'Aerodynamic additions stay flush within vehicle width and do not obstruct rear lighting.',
        recommendation: 'Verify high-mount stop lamp remains unobstructed.',
      })
    );
  }

  // 7. Headlights (CMVR Rules 102, 105, 106 & AIS-008/010)
  const illegalHeadlightColors = new Set(['red', 'blue', 'green', 'ice_blue']);
  if (
    illegalHeadlightColors.has(headlights.color) ||
    (headlights.colorTemperatureK ?? 5000) > 6500 ||
    (headlights.tintLevel && headlights.tintLevel !== 'none') ||
    headlights.type === 'aftermarket_hid_unhomologated' ||
    headlights.aisCompliant === false
  ) {
    checks.push(
      createCheck({
        ruleId: 'IND-CMVR102-LIGHTING',
        domain: 'headlights',
        provision: 'CMVR Rules 102, 105, 106, 108 & AIS-008/010',
        title: 'Headlight Beam Color, Output & Lens Tint',
        status: 'FAIL',
        observed: `Type: ${headlights.type || 'stock'}, Color: ${headlights.color || 'white'} (${headlights.colorTemperatureK || 5000}K), Tint: ${headlights.tintLevel || 'none'}`,
        rationale:
          'Smoked lenses, non-white/yellow beams (>6500K blue/red/green), or unhomologated HID/LED kits violate CMVR lighting and anti-glare norms.',
        recommendation:
          'Install only AIS/E-mark compliant clear-lens headlamps emitting white or warm-white light (4300K–6000K).',
      })
    );
  } else {
    checks.push(
      createCheck({
        ruleId: 'IND-CMVR102-LIGHTING',
        domain: 'headlights',
        provision: 'CMVR Rules 102–106 & AIS-008',
        title: 'Headlight Assembly Compliance',
        status: 'PASS',
        observed: `Type: ${headlights.type || 'stock'}, Color: ${headlights.color || 'white'}, Tint: none`,
        rationale: 'Clear lenses with compliant white/selective yellow output.',
        recommendation: 'Verify proper vertical beam aim after installation.',
      })
    );
  }

  // 8. Fog Lights & Auxiliary Lamps (CMVR Rules 104–108)
  const illegalFogColors = new Set(['blue', 'red', 'strobe']);
  if (
    fogLights.enabled &&
    (illegalFogColors.has(fogLights.color) ||
      fogLights.housingType === 'auxiliary_uncovered_lightbar' ||
      (fogLights.wattage ?? 35) > 55)
  ) {
    checks.push(
      createCheck({
        ruleId: 'IND-CMVR106-FOGLIGHTS',
        domain: 'fogLights',
        provision: 'CMVR Rules 104, 106, 108',
        title: 'Fog Lights & Auxiliary Illumination',
        status: 'FAIL',
        observed: `Color: ${fogLights.color}, Housing: ${fogLights.housingType}, Wattage: ${fogLights.wattage || 35}W`,
        rationale:
          'Uncovered auxiliary lightbars, strobe/red/blue fog lamps, or over-wattage lamps (>55W) are prohibited on public Indian highways.',
        recommendation:
          'Restrict fog lamps to bumper-recessed white or selective yellow units (<= 55W) and keep off-road bars covered on public roads.',
      })
    );
  } else {
    checks.push(
      createCheck({
        ruleId: 'IND-CMVR106-FOGLIGHTS',
        domain: 'fogLights',
        provision: 'CMVR Rule 106',
        title: 'Fog Lamp Configuration',
        status: 'PASS',
        observed: `Color: ${fogLights.color || 'white'}, Housing: ${fogLights.housingType || 'oem_bumper_recessed'}`,
        rationale: 'Fog lighting adheres to recessed OEM placement and permissible color/wattage bounds.',
        recommendation: 'None required.',
      })
    );
  }

  // 9. Roof Structure (MV Act Sec 52)
  if (roof.structuralCut === true || roof.modificationType === 'aftermarket_sunroof_cut') {
    checks.push(
      createCheck({
        ruleId: 'IND-MV52-ROOF',
        domain: 'roof',
        provision: 'MV Act 1988 Section 52 (Structural Body Shell)',
        title: 'Roof Sheet-Metal Structural Integrity',
        status: 'FAIL',
        observed: `Modification: ${roof.modificationType}, Structural cut: ${Boolean(roof.structuralCut)}`,
        rationale:
          'Cutting structural roof ribs/sheet metal for aftermarket sunroof retrofits compromises crash/rollover safety and is prohibited under Section 52.',
        recommendation: 'Do not cut OEM roof structure; limit roof styling to non-structural vinyl/PPF wraps.',
      })
    );
  } else if (roof.modificationType && roof.modificationType !== 'stock') {
    checks.push(
      createCheck({
        ruleId: 'IND-MV52-ROOF',
        domain: 'roof',
        provision: 'MV Act 1988 Section 52',
        title: 'Non-Structural Roof Finish',
        status: 'CONDITIONAL',
        observed: `Modification: ${roof.modificationType}, Finish: ${roof.finish || 'gloss'}`,
        rationale:
          'Non-structural roof wraps/PPF do not weaken chassis integrity, though dual-tone color changes may require RC endorsement depending on state RTO policy.',
        recommendation: 'Confirm dual-tone roof wrap acceptance with your local RTO if contrasting heavily with RC color.',
      })
    );
  } else {
    checks.push(
      createCheck({
        ruleId: 'IND-MV52-ROOF',
        domain: 'roof',
        provision: 'MV Act 1988 Section 52',
        title: 'Roof Structure',
        status: 'PASS',
        observed: 'Stock roof configuration preserved',
        rationale: 'Original roof structure untouched.',
        recommendation: 'None required.',
      })
    );
  }

  // 10. Brakes & Interior Restraints
  if (
    brakeCalipers.kitType === 'aftermarket_unverified' ||
    interior.airbagPreserved === false ||
    interior.seatCountChanged === true
  ) {
    checks.push(
      createCheck({
        ruleId: 'IND-AIS-SAFETY',
        domain: brakeCalipers.kitType === 'aftermarket_unverified' ? 'brakeCalipers' : 'interior',
        provision: 'MV Act Section 52 & CMVR Safety Restraint Rules',
        title: 'Braking Certification & Interior Safety Restraints',
        status: 'FAIL',
        observed: `Brake kit: ${brakeCalipers.kitType || 'stock'}, Airbag preserved: ${interior.airbagPreserved !== false}, Seat count changed: ${Boolean(interior.seatCountChanged)}`,
        rationale:
          'Unhomologated brake conversions, airbag removal (e.g., non-airbag aftermarket steering wheel), or unauthorized seat-count alterations fail Indian roadworthiness.',
        recommendation:
          'Retain OEM airbags, seatbelts, seating capacity, and certified/homologated braking hydraulics.',
      })
    );
  } else {
    checks.push(
      createCheck({
        ruleId: 'IND-AIS-SAFETY',
        domain: 'interior',
        provision: 'MV Act Section 52',
        title: 'Brake Calipers & Interior Restraints',
        status: 'PASS',
        observed: `Caliper kit: ${brakeCalipers.kitType || 'stock'}, Upholstery: ${interior.upholsteryMaterial || 'stock'}, Airbags preserved: true`,
        rationale: 'Cosmetic caliper finishes and upholstery upgrades preserve factory safety restraints and seating capacity.',
        recommendation: 'Ensure side-airbag seat stitching remains airbag-deployment compatible if re-upholstering seats.',
      })
    );
  }

  const summary = {
    totalChecks: checks.length,
    pass: checks.filter((c) => c.status === 'PASS').length,
    conditional: checks.filter((c) => c.status === 'CONDITIONAL').length,
    rtoApprovalRequired: checks.filter((c) => c.status === 'RTO_APPROVAL_REQUIRED').length,
    fail: checks.filter((c) => c.status === 'FAIL').length,
  };

  let overallStatus = 'COMPLIANT_WITH_CONDITIONS';
  if (summary.fail > 0) {
    overallStatus = 'NON_COMPLIANT';
  } else if (summary.rtoApprovalRequired > 0) {
    overallStatus = 'REQUIRES_RTO_APPROVAL';
  }

  return {
    engineVersion: '1.0.0',
    jurisdiction: 'India (Motor Vehicles Act 1988 & CMVR 1989)',
    overallStatus,
    evaluatedAt: new Date().toISOString(),
    legalDisclaimer: INDIAN_LEGAL_DISCLAIMER,
    summary,
    checks,
  };
}

export function getComplianceRulesCatalog() {
  return {
    jurisdiction: 'India (Motor Vehicles Act 1988 & CMVR 1989)',
    legalDisclaimer: INDIAN_LEGAL_DISCLAIMER,
    rules: INDIAN_COMPLIANCE_RULES,
  };
}
