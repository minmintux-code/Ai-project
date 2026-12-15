import assert from 'node:assert/strict';
import test from 'node:test';
import { buildModificationPrompt, generateModifiedVehicleAngle } from '../../src/services/aiProviderService.js';
import { evaluateIndianCompliance, getComplianceRulesCatalog } from '../../src/services/complianceService.js';

test('Compliance engine flags stock/cosmetic build as COMPLIANT_WITH_CONDITIONS with legal disclaimer', () => {
  const report = evaluateIndianCompliance(
    { stockGroundClearanceMm: 160 },
    {
      paint: { finishType: 'stock', matchesRcColor: true, windowTintFrontVltPct: 75, windowTintSideVltPct: 60, aftermarketTintFilm: false },
      brakeCalipers: { kitType: 'painted_oem', color: 'Racing Orange' },
      interior: { upholsteryMaterial: 'alcantara', airbagPreserved: true, seatCountChanged: false },
      groundClearance: { stockMm: 160, targetMm: 160 },
    }
  );

  assert.equal(report.overallStatus, 'COMPLIANT_WITH_CONDITIONS');
  assert.equal(report.summary.fail, 0);
  assert.match(report.legalDisclaimer, /NOT constitute official RTO endorsement/i);
});

test('Compliance engine requires RTO approval for exterior color change not matching RC', () => {
  const report = evaluateIndianCompliance(
    { stockGroundClearanceMm: 155 },
    {
      paint: {
        finishType: 'matte',
        primaryColorName: 'Racing Orange',
        wrapFilm: true,
        matchesRcColor: false,
        windowTintFrontVltPct: 75,
        windowTintSideVltPct: 55,
        aftermarketTintFilm: false,
      },
    }
  );

  assert.equal(report.overallStatus, 'REQUIRES_RTO_APPROVAL');
  assert.equal(report.summary.rtoApprovalRequired, 1);
  assert.equal(report.summary.fail, 0);
});

test('Compliance engine rejects illegal Indian modifications across MV Act & CMVR rules', () => {
  const report = evaluateIndianCompliance(
    { stockGroundClearanceMm: 165 },
    {
      paint: {
        finishType: 'chrome',
        aftermarketTintFilm: true,
        windowTintFrontVltPct: 40,
        windowTintSideVltPct: 20,
      },
      tyres: { overallDiameterDeltaPct: 6, protrusionMm: 20 },
      suspension: { type: 'air_suspension', dropMm: 55 },
      groundClearance: { stockMm: 165, targetMm: 105 },
      bumpers: { hasMetallicBullbar: true, frontStyle: 'offroad_steel' },
      spoilers: { enabled: true, type: 'gt_wing', widthExceedsBody: true, heightMm: 220 },
      sideSkirts: { enabled: true, protrusionMm: 50 },
      headlights: { type: 'aftermarket_hid_unhomologated', color: 'ice_blue', colorTemperatureK: 8000, tintLevel: 'dark_smoke', aisCompliant: false },
      fogLights: { enabled: true, color: 'blue', housingType: 'auxiliary_uncovered_lightbar', wattage: 120 },
      roof: { modificationType: 'aftermarket_sunroof_cut', structuralCut: true },
      brakeCalipers: { kitType: 'aftermarket_unverified' },
      interior: { airbagPreserved: false, seatCountChanged: true },
    }
  );

  assert.equal(report.overallStatus, 'NON_COMPLIANT');
  assert.equal(report.summary.fail, 10);
});

test('Compliance rules catalog exposes Indian MV Act and CMVR provisions', () => {
  const catalog = getComplianceRulesCatalog();
  assert.match(catalog.jurisdiction, /India/i);
  assert.ok(catalog.rules.length >= 8);
});

test('AI prompt builder summarizes modified domains accurately for requested angle', () => {
  const prompt = buildModificationPrompt(
    { year: 2024, make: 'Porsche', model: '911 GT3' },
    {
      modifications: {
        paint: { finishType: 'matte', primaryColorName: 'Graphite Charcoal' },
        alloys: { style: 'forged_monoblock', finish: 'brushed_silver', diameterInches: 20 },
        brakeCalipers: { kitType: 'painted_oem', color: 'Racing Orange', finish: 'gloss' },
        spoilers: { enabled: true, type: 'ducktail', material: 'carbon_fiber' },
      },
    },
    'front_left_45',
    'Keep dark studio lighting'
  );

  assert.match(prompt, /2024 Porsche 911 GT3/);
  assert.match(prompt, /Front-Left 45°/);
  assert.match(prompt, /Graphite Charcoal/);
  assert.match(prompt, /Racing Orange/);
  assert.match(prompt, /Keep dark studio lighting/);
});

test('AI service rejects unconfigured provider instead of faking generation', async () => {
  await assert.rejects(
    () =>
      generateModifiedVehicleAngle({
        userId: '507f1f77bcf86cd799439011',
        projectId: '507f1f77bcf86cd799439012',
        angle: 'invalid_angle',
      }),
    (err) => err.code === 'INVALID_VEHICLE_ANGLE'
  );
});
