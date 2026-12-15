import mongoose from 'mongoose';
import { ALL_VEHICLE_ANGLES } from '../constants/vehicleAngles.js';

const aiGenerationJobSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: true,
      index: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ModificationProject',
      required: true,
      index: true,
    },
    angle: {
      type: String,
      enum: ALL_VEHICLE_ANGLES,
      required: true,
    },
    sourceOriginalImage: {
      url: { type: String, required: true },
      publicId: { type: String, required: true },
    },
    provider: {
      type: String,
      required: true,
    },
    model: {
      type: String,
      default: '',
    },
    prompt: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ['pending', 'processing', 'succeeded', 'failed'],
      default: 'pending',
    },
    providerRequestId: {
      type: String,
      default: null,
    },
    modifiedImage: {
      url: { type: String, default: null },
      publicId: { type: String, default: null },
      width: { type: Number, default: null },
      height: { type: Number, default: null },
      format: { type: String, default: null },
      bytes: { type: Number, default: null },
    },
    errorMessage: {
      type: String,
      default: null,
    },
    durationMs: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

aiGenerationJobSchema.index({ owner: 1, project: 1, createdAt: -1 });

export const AiGenerationJob = mongoose.model('AiGenerationJob', aiGenerationJobSchema);
