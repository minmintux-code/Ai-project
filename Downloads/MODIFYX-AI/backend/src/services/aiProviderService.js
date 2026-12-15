import { env } from '../config/env.js';
import { ANGLE_METADATA } from '../constants/vehicleAngles.js';
import { AiGenerationJob } from '../models/AiGenerationJob.js';
import { AppError } from '../utils/AppError.js';
import { assertCloudinaryConfigured, uploadImageBuffer } from './cloudinaryService.js';
import { assertProjectOwnership } from './modificationService.js';
import { assertValidAngle, getOriginalPhotoByAngle } from './uploadService.js';
import { assertVehicleOwnership } from './vehicleService.js';

export const SUPPORTED_AI_PROVIDERS = ['openai', 'stability', 'replicate', 'custom'];

export function getAiProviderStatus() {
  const configured = Boolean(env.ai.provider && env.ai.apiKey);
  return {
    configured,
    activeProvider: env.ai.provider || null,
    model: env.ai.model || null,
    hasCustomBaseUrl: Boolean(env.ai.baseUrl),
    supportedProviders: SUPPORTED_AI_PROVIDERS,
    requiredEnvVars: ['AI_IMAGE_PROVIDER', 'AI_PROVIDER_API_KEY'],
  };
}

export function buildModificationPrompt(vehicle, project, angle, customInstructions = '') {
  const mod = project.modifications || {};
  const angleMeta = ANGLE_METADATA[angle];
  const changes = [];

  if (mod.paint?.finishType && mod.paint.finishType !== 'stock') {
    changes.push(
      `Exterior body finish: ${mod.paint.finishType} paint in ${mod.paint.primaryColorName || mod.paint.primaryColorHex}`
    );
  }
  if (mod.alloys?.style && mod.alloys.style !== 'stock') {
    changes.push(
      `Wheels: ${mod.alloys.diameterInches || 17}-inch ${mod.alloys.style.replaceAll('_', ' ')} alloys in ${mod.alloys.finish?.replaceAll('_', ' ') || 'metallic silver'}`
    );
  }
  if (mod.tyres?.profile && mod.tyres.profile !== 'stock') {
    changes.push(`Tyres: ${mod.tyres.profile.replaceAll('_', ' ')} tyres`);
  }
  if (mod.brakeCalipers?.kitType && mod.brakeCalipers.kitType !== 'stock') {
    changes.push(
      `Brake calipers: ${mod.brakeCalipers.color || 'racing orange'} (${mod.brakeCalipers.finish || 'gloss'})`
    );
  }
  if (mod.sideSkirts?.enabled) {
    changes.push(
      `Side skirts: ${mod.sideSkirts.style?.replaceAll('_', ' ')} in ${mod.sideSkirts.material?.replaceAll('_', ' ')}`
    );
  }
  if (mod.spoilers?.enabled && mod.spoilers.type !== 'none') {
    changes.push(
      `Rear spoiler: ${mod.spoilers.type?.replaceAll('_', ' ')} in ${mod.spoilers.material?.replaceAll('_', ' ')}`
    );
  }
  if (mod.bumpers?.frontStyle !== 'stock' || mod.bumpers?.rearStyle !== 'stock') {
    changes.push(
      `Bumpers: front ${mod.bumpers?.frontStyle?.replaceAll('_', ' ') || 'stock'}, rear ${mod.bumpers?.rearStyle?.replaceAll('_', ' ') || 'stock'}`
    );
  }
  if (mod.headlights?.type && mod.headlights.type !== 'stock') {
    changes.push(`Headlights: ${mod.headlights.type.replaceAll('_', ' ')} (${mod.headlights.color || 'white'})`);
  }
  if (mod.fogLights?.enabled && mod.fogLights.color !== 'none') {
    changes.push(`Fog lights: ${mod.fogLights.color?.replaceAll('_', ' ')}`);
  }
  if (mod.roof?.modificationType && mod.roof.modificationType !== 'stock') {
    changes.push(`Roof: ${mod.roof.modificationType.replaceAll('_', ' ')} (${mod.roof.finish || 'gloss'})`);
  }
  if (mod.suspension?.type && mod.suspension.type !== 'stock') {
    changes.push(
      `Stance & suspension: ${mod.suspension.type.replaceAll('_', ' ')} targeting ${mod.groundClearance?.targetMm || vehicle.stockGroundClearanceMm}mm clearance`
    );
  }
  if (mod.interior?.upholsteryMaterial && mod.interior.upholsteryMaterial !== 'stock') {
    changes.push(
      `Visible interior trim: ${mod.interior.upholsteryMaterial.replaceAll('_', ' ')} (${mod.interior.primaryColor || 'charcoal'})`
    );
  }

  const modSummary =
    changes.length > 0
      ? changes.join('; ')
      : 'Clean studio refinement preserving OEM vehicle trim';

  const customNotes = customInstructions?.trim()
    ? ` Additional guidance: ${customInstructions.trim()}.`
    : '';

  return (
    `Edit this photograph of a ${vehicle.year} ${vehicle.make} ${vehicle.model} captured from the ${angleMeta.label}. ` +
    `Apply only these automotive modifications accurately while strictly preserving camera angle, background environment, vehicle body proportions, and license-plate privacy: ` +
    `${modSummary}.${customNotes}`
  );
}

async function fetchWithTimeout(fetchFn, url, options, timeoutMs) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetchFn(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

async function runOpenAiEdit({ fetchFn, apiKey, model, baseUrl, timeoutMs, imageBuffer, prompt }) {
  const endpoint = baseUrl || 'https://api.openai.com/v1/images/edits';
  const formData = new FormData();
  formData.append('model', model || 'gpt-image-1');
  formData.append('prompt', prompt);
  formData.append('image', new Blob([imageBuffer], { type: 'image/png' }), 'vehicle.png');

  const response = await fetchWithTimeout(
    fetchFn,
    endpoint,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}` },
      body: formData,
    },
    timeoutMs
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new AppError(
      `OpenAI image edit request failed (${response.status}): ${errText.slice(0, 300)}`,
      502,
      'AI_PROVIDER_REQUEST_FAILED'
    );
  }

  const payload = await response.json();
  const item = payload?.data?.[0];
  if (item?.b64_json) {
    return {
      buffer: Buffer.from(item.b64_json, 'base64'),
      providerRequestId: payload.created ? String(payload.created) : null,
    };
  }
  if (item?.url) {
    const imgResp = await fetchWithTimeout(fetchFn, item.url, {}, timeoutMs);
    if (!imgResp.ok) {
      throw new AppError('Failed to download generated image from OpenAI URL', 502, 'AI_IMAGE_FETCH_FAILED');
    }
    return {
      buffer: Buffer.from(await imgResp.arrayBuffer()),
      providerRequestId: payload.created ? String(payload.created) : null,
    };
  }

  throw new AppError('OpenAI response did not include an edited image', 502, 'AI_EMPTY_RESPONSE');
}

async function runStabilityEdit({ fetchFn, apiKey, baseUrl, timeoutMs, imageBuffer, prompt }) {
  const endpoint = baseUrl || 'https://api.stability.ai/v2beta/stable-image/edit/search-and-replace';
  const formData = new FormData();
  formData.append('image', new Blob([imageBuffer], { type: 'image/png' }), 'vehicle.png');
  formData.append('prompt', prompt);
  formData.append('search_prompt', 'car body, wheels, aero, lights');
  formData.append('output_format', 'png');

  const response = await fetchWithTimeout(
    fetchFn,
    endpoint,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: 'image/*',
      },
      body: formData,
    },
    timeoutMs
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new AppError(
      `Stability AI image edit failed (${response.status}): ${errText.slice(0, 300)}`,
      502,
      'AI_PROVIDER_REQUEST_FAILED'
    );
  }

  return {
    buffer: Buffer.from(await response.arrayBuffer()),
    providerRequestId: response.headers.get('x-request-id') || null,
  };
}

async function runReplicateEdit({ fetchFn, apiKey, model, baseUrl, timeoutMs, imageBuffer, prompt }) {
  const endpoint = baseUrl || 'https://api.replicate.com/v1/predictions';
  if (!model) {
    throw new AppError(
      'AI_PROVIDER_MODEL (Replicate version ID) is required when AI_IMAGE_PROVIDER=replicate',
      503,
      'AI_MODEL_NOT_CONFIGURED'
    );
  }

  const dataUri = `data:image/png;base64,${imageBuffer.toString('base64')}`;
  const response = await fetchWithTimeout(
    fetchFn,
    endpoint,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        Prefer: 'wait=60',
      },
      body: JSON.stringify({
        version: model,
        input: { image: dataUri, prompt },
      }),
    },
    timeoutMs
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new AppError(
      `Replicate prediction failed (${response.status}): ${errText.slice(0, 300)}`,
      502,
      'AI_PROVIDER_REQUEST_FAILED'
    );
  }

  const prediction = await response.json();
  const outputUrl = Array.isArray(prediction.output) ? prediction.output[0] : prediction.output;
  if (!outputUrl || typeof outputUrl !== 'string') {
    throw new AppError(
      'Replicate prediction completed without a synchronous image output URL',
      502,
      'AI_EMPTY_RESPONSE'
    );
  }

  const imgResp = await fetchWithTimeout(fetchFn, outputUrl, {}, timeoutMs);
  if (!imgResp.ok) {
    throw new AppError('Failed to fetch output image from Replicate', 502, 'AI_IMAGE_FETCH_FAILED');
  }

  return {
    buffer: Buffer.from(await imgResp.arrayBuffer()),
    providerRequestId: prediction.id || null,
  };
}

async function runCustomEdit({
  fetchFn,
  apiKey,
  model,
  baseUrl,
  timeoutMs,
  imageBuffer,
  prompt,
  angle,
}) {
  if (!baseUrl) {
    throw new AppError(
      'AI_PROVIDER_BASE_URL is required when AI_IMAGE_PROVIDER=custom',
      503,
      'AI_BASE_URL_MISSING'
    );
  }

  const response = await fetchWithTimeout(
    fetchFn,
    baseUrl,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: model || undefined,
        angle,
        prompt,
        imageBase64: imageBuffer.toString('base64'),
      }),
    },
    timeoutMs
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new AppError(
      `Custom AI provider failed (${response.status}): ${errText.slice(0, 300)}`,
      502,
      'AI_PROVIDER_REQUEST_FAILED'
    );
  }

  const contentType = response.headers.get('content-type') || '';
  if (contentType.startsWith('image/')) {
    return {
      buffer: Buffer.from(await response.arrayBuffer()),
      providerRequestId: response.headers.get('x-request-id') || null,
    };
  }

  const payload = await response.json();
  if (!payload?.imageBase64) {
    throw new AppError('Custom AI provider response missing imageBase64', 502, 'AI_EMPTY_RESPONSE');
  }

  return {
    buffer: Buffer.from(payload.imageBase64, 'base64'),
    providerRequestId: payload.requestId || null,
  };
}

const PROVIDER_ADAPTERS = {
  openai: runOpenAiEdit,
  stability: runStabilityEdit,
  replicate: runReplicateEdit,
  custom: runCustomEdit,
};

export async function generateModifiedVehicleAngle({
  userId,
  projectId,
  angle,
  customInstructions = '',
  fetchFn = globalThis.fetch,
  uploader = uploadImageBuffer,
  aiConfigOverride = null,
}) {
  assertValidAngle(angle);

  const project = await assertProjectOwnership(projectId, userId);
  const vehicle = await assertVehicleOwnership(project.vehicle, userId);

  const sourcePhoto = getOriginalPhotoByAngle(vehicle, angle);
  if (!sourcePhoto?.url) {
    throw new AppError(
      `No original photo uploaded for "${angle}". Upload the original angle before generating AI edits.`,
      400,
      'ORIGINAL_ANGLE_MISSING'
    );
  }

  const aiConfig = aiConfigOverride || env.ai;
  if (!aiConfig.provider || !aiConfig.apiKey) {
    throw new AppError(
      'AI image editing provider is not configured. Set AI_IMAGE_PROVIDER and AI_PROVIDER_API_KEY in environment variables.',
      503,
      'AI_PROVIDER_NOT_CONFIGURED'
    );
  }

  const adapter = PROVIDER_ADAPTERS[aiConfig.provider];
  if (!adapter) {
    throw new AppError(
      `Unsupported AI_IMAGE_PROVIDER "${aiConfig.provider}". Supported providers: ${SUPPORTED_AI_PROVIDERS.join(', ')}`,
      400,
      'UNSUPPORTED_AI_PROVIDER'
    );
  }

  if (uploader === uploadImageBuffer) {
    assertCloudinaryConfigured();
  }

  const prompt = buildModificationPrompt(vehicle, project, angle, customInstructions);
  const startedAt = Date.now();

  const job = await AiGenerationJob.create({
    owner: userId,
    vehicle: vehicle._id,
    project: project._id,
    angle,
    sourceOriginalImage: {
      url: sourcePhoto.url,
      publicId: sourcePhoto.publicId,
    },
    provider: aiConfig.provider,
    model: aiConfig.model || '',
    prompt,
    status: 'processing',
  });

  try {
    const sourceResp = await fetchWithTimeout(
      fetchFn,
      sourcePhoto.url,
      {},
      aiConfig.timeoutMs || env.ai.timeoutMs
    );
    if (!sourceResp.ok) {
      throw new AppError(
        `Failed to retrieve original vehicle photo from storage (${sourceResp.status})`,
        502,
        'SOURCE_IMAGE_FETCH_FAILED'
      );
    }

    const sourceBuffer = Buffer.from(await sourceResp.arrayBuffer());
    const editResult = await adapter({
      fetchFn,
      apiKey: aiConfig.apiKey,
      model: aiConfig.model,
      baseUrl: aiConfig.baseUrl,
      timeoutMs: aiConfig.timeoutMs || env.ai.timeoutMs,
      imageBuffer: sourceBuffer,
      prompt,
      angle,
    });

    const folder = `${env.cloudinary.baseFolder}/users/${userId}/vehicles/${vehicle._id}/modified/${project._id}`;
    const uploadedModified = await uploader({
      buffer: editResult.buffer,
      folder,
      publicId: `${angle}_${job._id}`,
      tags: ['modifyx', 'ai-modified', angle, `project_${project._id}`],
    });

    job.status = 'succeeded';
    job.providerRequestId = editResult.providerRequestId;
    job.modifiedImage = {
      url: uploadedModified.url,
      publicId: uploadedModified.publicId,
      width: uploadedModified.width,
      height: uploadedModified.height,
      format: uploadedModified.format,
      bytes: uploadedModified.bytes,
    };
    job.durationMs = Date.now() - startedAt;
    await job.save();

    const modifiedEntry = {
      angle,
      url: uploadedModified.url,
      publicId: uploadedModified.publicId,
      sourceOriginalUrl: sourcePhoto.url,
      sourceOriginalPublicId: sourcePhoto.publicId,
      provider: aiConfig.provider,
      model: aiConfig.model || '',
      jobId: job._id,
      promptUsed: prompt,
      generatedAt: new Date(),
    };

    project.modifiedPhotos.push(modifiedEntry);
    await project.save();

    return {
      job,
      modifiedPhoto: project.modifiedPhotos[project.modifiedPhotos.length - 1],
    };
  } catch (error) {
    job.status = 'failed';
    job.errorMessage = error.message;
    job.durationMs = Date.now() - startedAt;
    await job.save();
    throw error;
  }
}

export async function listProjectAiJobs(projectId, userId) {
  await assertProjectOwnership(projectId, userId);
  return AiGenerationJob.find({ project: projectId, owner: userId }).sort({ createdAt: -1 });
}

export async function getAiJobById(jobId, userId) {
  const job = await AiGenerationJob.findById(jobId);
  if (!job) {
    throw new AppError('AI generation job not found', 404, 'AI_JOB_NOT_FOUND');
  }
  if (job.owner.toString() !== userId.toString()) {
    throw new AppError('You do not have permission to view this AI generation job', 403, 'FORBIDDEN_AI_JOB_ACCESS');
  }
  return job;
}
