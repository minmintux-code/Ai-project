import assert from 'node:assert/strict';
import test, { after, before, beforeEach } from 'node:test';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';

// Ensure test JWT secret is provided ONLY in test runtime
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = process.env.JWT_SECRET || 'modifyx_test_only_signing_key_not_for_production_12345';

const { app } = await import('../../src/app.js');
const { connectDatabase, disconnectDatabase } = await import('../../src/config/database.js');
const { User } = await import('../../src/models/User.js');
const { Vehicle } = await import('../../src/models/Vehicle.js');
const { ModificationProject } = await import('../../src/models/ModificationProject.js');
const { uploadSingleVehicleAngle, uploadBatchVehicleAngles } = await import('../../src/services/uploadService.js');
const { generateModifiedVehicleAngle } = await import('../../src/services/aiProviderService.js');

let mongoServer;

const SAMPLE_PNG_BUFFER = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
  0x00, 0x00, 0x00, 0x0d, 0x49, 0x48, 0x44, 0x52,
]);
const SAMPLE_JPEG_BUFFER = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]);
const FAKE_EXECUTABLE_BUFFER = Buffer.from('MZ_NOT_A_REAL_JPEG_IMAGE_PAYLOAD');

before(async () => {
  mongoServer = await MongoMemoryServer.create();
  await connectDatabase(mongoServer.getUri(), { required: true });
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Vehicle.deleteMany({}),
    ModificationProject.deleteMany({}),
  ]);
});

after(async () => {
  await disconnectDatabase();
  if (mongoServer) {
    await mongoServer.stop();
  }
});

async function registerTestUser(overrides = {}) {
  const payload = {
    name: overrides.name || 'Aarav Mehta',
    email: overrides.email || 'aarav@modifyx.test',
    password: overrides.password || 'StrongPass#2026',
  };
  const res = await request(app).post('/api/auth/register').send(payload);
  return { res, user: res.body.data?.user, token: res.body.data?.token };
}

test('GET /api/health verifies server and MongoDB status', async () => {
  const res = await request(app).get('/api/health');

  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.status, 'ok');
  assert.equal(res.body.database.connected, true);
  assert.equal(res.body.database.state, 'connected');
  assert.equal(typeof res.body.database.pingMs, 'number');
});

test('Auth module: register with bcrypt hashing, prevent duplicates, login, and JWT protection', async () => {
  const { res: regRes, user, token } = await registerTestUser();
  assert.equal(regRes.status, 201);
  assert.ok(token);
  assert.equal(user.email, 'aarav@modifyx.test');
  assert.equal(user.passwordHash, undefined);

  const dbUser = await User.findById(user._id).select('+passwordHash');
  assert.ok(dbUser.passwordHash.startsWith('$2'));

  const dupRes = await request(app).post('/api/auth/register').send({
    name: 'Duplicate',
    email: 'aarav@modifyx.test',
    password: 'StrongPass#2026',
  });
  assert.equal(dupRes.status, 409);

  const badLogin = await request(app).post('/api/auth/login').send({
    email: 'aarav@modifyx.test',
    password: 'WrongPassword123',
  });
  assert.equal(badLogin.status, 401);

  const goodLogin = await request(app).post('/api/auth/login').send({
    email: 'aarav@modifyx.test',
    password: 'StrongPass#2026',
  });
  assert.equal(goodLogin.status, 200);
  assert.ok(goodLogin.body.data.token);

  const noTokenMe = await request(app).get('/api/auth/me');
  assert.equal(noTokenMe.status, 401);

  const meRes = await request(app)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${goodLogin.body.data.token}`);
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.data.user.email, 'aarav@modifyx.test');
});

test('Vehicle module: supports multiple vehicles per user and enforces strict ownership', async () => {
  const userA = await registerTestUser({ email: 'ownerA@modifyx.test' });
  const userB = await registerTestUser({ name: 'Riya', email: 'ownerB@modifyx.test' });

  const v1 = await request(app)
    .post('/api/vehicles')
    .set('Authorization', `Bearer ${userA.token}`)
    .send({
      make: 'Mahindra',
      model: 'Thar Roxx',
      year: 2025,
      vehicleCategory: 'suv',
      registrationNumber: 'mh12ab1234',
      rcRegisteredColor: 'Stealth Black',
      stockGroundClearanceMm: 226,
    });
  assert.equal(v1.status, 201);
  assert.equal(v1.body.data.vehicle.registrationNumber, 'MH12AB1234');

  const v2 = await request(app)
    .post('/api/vehicles')
    .set('Authorization', `Bearer ${userA.token}`)
    .send({
      make: 'Volkswagen',
      model: 'Virtus GT',
      year: 2024,
      vehicleCategory: 'sedan',
      stockGroundClearanceMm: 179,
    });
  assert.equal(v2.status, 201);

  const listRes = await request(app)
    .get('/api/vehicles')
    .set('Authorization', `Bearer ${userA.token}`);
  assert.equal(listRes.status, 200);
  assert.equal(listRes.body.data.vehicles.length, 2);

  // User B cannot view, update, or delete User A's vehicle
  const vehicleId = v1.body.data.vehicle._id;
  const forbiddenGet = await request(app)
    .get(`/api/vehicles/${vehicleId}`)
    .set('Authorization', `Bearer ${userB.token}`);
  assert.equal(forbiddenGet.status, 403);

  const forbiddenDelete = await request(app)
    .delete(`/api/vehicles/${vehicleId}`)
    .set('Authorization', `Bearer ${userB.token}`);
  assert.equal(forbiddenDelete.status, 403);

  const patchRes = await request(app)
    .patch(`/api/vehicles/${vehicleId}`)
    .set('Authorization', `Bearer ${userA.token}`)
    .send({ nickname: 'Trail Edition' });
  assert.equal(patchRes.status, 200);
  assert.equal(patchRes.body.data.vehicle.nickname, 'Trail Edition');
});

test('Upload module: validates file MIME/magic bytes, checks ownership, and stores 4 primary + 45-deg photos separately', async () => {
  const userA = await registerTestUser({ email: 'uploadA@modifyx.test' });
  const userB = await registerTestUser({ email: 'uploadB@modifyx.test' });

  const anglesRes = await request(app).get('/api/uploads/angles');
  assert.equal(anglesRes.status, 200);
  assert.deepEqual(anglesRes.body.data.primaryAngles, ['front', 'rear', 'left', 'right']);
  assert.equal(anglesRes.body.data.optional45Angles.length, 4);

  const vRes = await request(app)
    .post('/api/vehicles')
    .set('Authorization', `Bearer ${userA.token}`)
    .send({ make: 'Tata', model: 'Curvv', year: 2025, vehicleCategory: 'suv' });
  const vehicleId = vRes.body.data.vehicle._id;

  // Reject spoofed JPEG containing non-image bytes
  const spoofedRes = await request(app)
    .post(`/api/uploads/vehicles/${vehicleId}/angle/front`)
    .set('Authorization', `Bearer ${userA.token}`)
    .attach('image', FAKE_EXECUTABLE_BUFFER, { filename: 'spoof.jpg', contentType: 'image/jpeg' });
  assert.equal(spoofedRes.status, 400);
  assert.equal(spoofedRes.body.error.code, 'INVALID_IMAGE_SIGNATURE');

  // Reject unsupported SVG MIME type
  const svgRes = await request(app)
    .post(`/api/uploads/vehicles/${vehicleId}/angle/front`)
    .set('Authorization', `Bearer ${userA.token}`)
    .attach('image', Buffer.from('<svg></svg>'), { filename: 'car.svg', contentType: 'image/svg+xml' });
  assert.equal(svgRes.status, 400);
  assert.equal(svgRes.body.error.code, 'UNSUPPORTED_IMAGE_TYPE');

  // Reject upload by non-owner BEFORE processing
  const nonOwnerRes = await request(app)
    .post(`/api/uploads/vehicles/${vehicleId}/angle/front`)
    .set('Authorization', `Bearer ${userB.token}`)
    .attach('image', SAMPLE_PNG_BUFFER, { filename: 'front.png', contentType: 'image/png' });
  assert.equal(nonOwnerRes.status, 403);

  // If Cloudinary is unconfigured in env, valid upload returns honest 503 CLOUDINARY_NOT_CONFIGURED
  const unconfiguredRes = await request(app)
    .post(`/api/uploads/vehicles/${vehicleId}/angle/front`)
    .set('Authorization', `Bearer ${userA.token}`)
    .attach('image', SAMPLE_PNG_BUFFER, { filename: 'front.png', contentType: 'image/png' });
  assert.equal(unconfiguredRes.status, 503);
  assert.equal(unconfiguredRes.body.error.code, 'CLOUDINARY_NOT_CONFIGURED');

  // Service-level verification with test storage adapter confirms 4-direction + optional 45° capture completeness
  const fakeUploader = async ({ folder, publicId }) => ({
    url: `https://res.cloudinary.test/${folder}/${publicId}.png`,
    publicId: `${folder}/${publicId}`,
    width: 1920,
    height: 1080,
    format: 'png',
    bytes: 2048,
    uploadedAt: new Date(),
  });

  await uploadBatchVehicleAngles({
    vehicleId,
    userId: userA.user._id,
    filesByAngle: {
      front: [{ buffer: SAMPLE_PNG_BUFFER }],
      rear: [{ buffer: SAMPLE_JPEG_BUFFER }],
      left: [{ buffer: SAMPLE_PNG_BUFFER }],
      right: [{ buffer: SAMPLE_JPEG_BUFFER }],
    },
    uploader: fakeUploader,
  });

  const opt45 = await uploadSingleVehicleAngle({
    vehicleId,
    userId: userA.user._id,
    angle: 'front_left_45',
    file: { buffer: SAMPLE_PNG_BUFFER },
    uploader: fakeUploader,
  });

  assert.equal(opt45.captureSummary.isBaseCaptureComplete, true);
  assert.equal(opt45.captureSummary.totalOriginalPhotos, 5);
  assert.deepEqual(opt45.captureSummary.uploaded45Angles, ['front_left_45']);
});

test('Modification projects, all 13 domains, AI provider separation, and Indian compliance', async () => {
  const userA = await registerTestUser({ email: 'builder@modifyx.test' });
  const userB = await registerTestUser({ email: 'stranger@modifyx.test' });

  const catalogRes = await request(app).get('/api/modifications/catalog');
  assert.equal(catalogRes.status, 200);
  assert.equal(catalogRes.body.data.domains.length, 13);

  const vehicleRes = await request(app)
    .post('/api/vehicles')
    .set('Authorization', `Bearer ${userA.token}`)
    .send({
      make: 'Hyundai',
      model: 'Verna Turbo',
      year: 2024,
      vehicleCategory: 'sedan',
      rcRegisteredColor: 'Abyss Black',
      stockGroundClearanceMm: 165,
    });
  const vehicleId = vehicleRes.body.data.vehicle._id;

  const projectRes = await request(app)
    .post('/api/projects')
    .set('Authorization', `Bearer ${userA.token}`)
    .send({
      vehicleId,
      title: 'Street Graphite Spec',
      description: 'Subtle OEM+ street-legal customization build',
    });
  assert.equal(projectRes.status, 201);
  const projectId = projectRes.body.data.project._id;

  // Update all 13 modification domains
  const modPatch = await request(app)
    .patch(`/api/modifications/${projectId}`)
    .set('Authorization', `Bearer ${userA.token}`)
    .send({
      alloys: { style: 'forged_monoblock', finish: 'brushed_silver', diameterInches: 17 },
      tyres: { profile: 'performance_summer', overallDiameterDeltaPct: 1.5, protrusionMm: 0 },
      brakeCalipers: { kitType: 'painted_oem', color: 'Racing Orange', colorHex: '#FF5500' },
      sideSkirts: { enabled: true, style: 'oem_plus_lip', material: 'carbon_fiber', protrusionMm: 10 },
      spoilers: { enabled: true, type: 'lip_spoiler', material: 'carbon_fiber', widthExceedsBody: false, heightMm: 35 },
      bumpers: { frontStyle: 'aero_lip_splitter', rearStyle: 'carbon_diffuser', hasMetallicBullbar: false },
      headlights: { type: 'oem_led', color: 'white', colorTemperatureK: 5500, tintLevel: 'none', aisCompliant: true },
      fogLights: { enabled: true, color: 'selective_yellow', housingType: 'oem_bumper_recessed', wattage: 35 },
      roof: { modificationType: 'ppf_gloss', finish: 'gloss', structuralCut: false },
      suspension: { type: 'oem_sport_springs', dropMm: 15 },
      groundClearance: { stockMm: 165, targetMm: 150 },
      paint: { finishType: 'metallic', primaryColorName: 'Abyss Black', matchesRcColor: true, aftermarketTintFilm: false, windowTintFrontVltPct: 75, windowTintSideVltPct: 55 },
      interior: { upholsteryMaterial: 'alcantara', primaryColor: 'Charcoal', accentColor: 'Racing Orange', airbagPreserved: true },
    });

  assert.equal(modPatch.status, 200);
  assert.equal(modPatch.body.data.modifications.brakeCalipers.color, 'Racing Orange');
  assert.equal(modPatch.body.data.complianceReport.overallStatus, 'COMPLIANT_WITH_CONDITIONS');

  // Single-domain update & unknown domain validation
  const badDomain = await request(app)
    .patch(`/api/modifications/${projectId}/domain/jetEngine`)
    .set('Authorization', `Bearer ${userA.token}`)
    .send({ enabled: true });
  assert.equal(badDomain.status, 400);

  // User B blocked from accessing User A's project
  const forbiddenProj = await request(app)
    .get(`/api/projects/${projectId}`)
    .set('Authorization', `Bearer ${userB.token}`);
  assert.equal(forbiddenProj.status, 403);

  // AI provider route does not fake results when original angle is missing or provider unconfigured
  const aiMissingAngle = await request(app)
    .post('/api/ai/generate')
    .set('Authorization', `Bearer ${userA.token}`)
    .send({ projectId, angle: 'front' });
  assert.equal(aiMissingAngle.status, 400);
  assert.equal(aiMissingAngle.body.error.code, 'ORIGINAL_ANGLE_MISSING');

  // Upload front original via service, then verify AI endpoint returns honest 503 when unconfigured
  await uploadSingleVehicleAngle({
    vehicleId,
    userId: userA.user._id,
    angle: 'front',
    file: { buffer: SAMPLE_PNG_BUFFER },
    uploader: async () => ({
      url: 'https://res.cloudinary.test/modifyx-ai/original/front.png',
      publicId: 'modifyx-ai/original/front',
    }),
  });

  const aiUnconfigured = await request(app)
    .post('/api/ai/generate')
    .set('Authorization', `Bearer ${userA.token}`)
    .send({ projectId, angle: 'front' });
  assert.equal(aiUnconfigured.status, 503);
  assert.equal(aiUnconfigured.body.error.code, 'AI_PROVIDER_NOT_CONFIGURED');

  // Service-level AI provider test proves original and modified images remain strictly separated
  const aiSuccess = await generateModifiedVehicleAngle({
    userId: userA.user._id,
    projectId,
    angle: 'front',
    aiConfigOverride: {
      provider: 'openai',
      apiKey: 'test-key-injected-only',
      model: 'gpt-image-1',
      timeoutMs: 5000,
    },
    fetchFn: async (url) => {
      if (url.includes('res.cloudinary.test')) {
        return new Response(SAMPLE_PNG_BUFFER, { status: 200 });
      }
      return new Response(
        JSON.stringify({ created: 1700000000, data: [{ b64_json: SAMPLE_PNG_BUFFER.toString('base64') }] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    },
    uploader: async ({ folder, publicId }) => ({
      url: `https://res.cloudinary.test/${folder}/${publicId}.png`,
      publicId: `${folder}/${publicId}`,
      width: 1920,
      height: 1080,
      format: 'png',
      bytes: 4096,
    }),
  });

  assert.equal(aiSuccess.job.status, 'succeeded');
  assert.match(aiSuccess.modifiedPhoto.publicId, /\/modified\//);

  const refreshedVehicle = await Vehicle.findById(vehicleId);
  const refreshedProject = await ModificationProject.findById(projectId);
  assert.equal(refreshedVehicle.originalPhotos.front.publicId, 'modifyx-ai/original/front');
  assert.equal(refreshedProject.modifiedPhotos.length, 1);
  assert.notEqual(
    refreshedProject.modifiedPhotos[0].publicId,
    refreshedVehicle.originalPhotos.front.publicId
  );

  // Compliance evaluation endpoint with non-compliant bullbar check
  const evalBad = await request(app)
    .post('/api/compliance/evaluate')
    .set('Authorization', `Bearer ${userA.token}`)
    .send({
      vehicleId,
      modifications: { bumpers: { hasMetallicBullbar: true } },
    });
  assert.equal(evalBad.status, 200);
  assert.equal(evalBad.body.data.report.overallStatus, 'NON_COMPLIANT');
});

test('Error middleware catches invalid ObjectIds and unknown endpoints cleanly', async () => {
  const user = await registerTestUser({ email: 'errors@modifyx.test' });

  const badId = await request(app)
    .get('/api/vehicles/not-a-valid-id')
    .set('Authorization', `Bearer ${user.token}`);
  assert.equal(badId.status, 400);
  assert.equal(badId.body.error.code, 'INVALID_OBJECT_ID');

  const notFound = await request(app).get('/api/nonexistent/route');
  assert.equal(notFound.status, 404);
  assert.equal(notFound.body.error.code, 'ROUTE_NOT_FOUND');
});
