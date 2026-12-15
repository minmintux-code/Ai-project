import mongoose from 'mongoose';
import { OPTIONAL_45_ANGLES, PRIMARY_ANGLES } from '../constants/vehicleAngles.js';

const photoAssetSchema = new mongoose.Schema(
  {
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    width: { type: Number, default: null },
    height: { type: Number, default: null },
    format: { type: String, default: null },
    bytes: { type: Number, default: null },
    uploadedAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const vehicleSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Vehicle owner is required'],
      index: true,
    },
    nickname: {
      type: String,
      trim: true,
      maxlength: [80, 'Nickname cannot exceed 80 characters'],
      default: '',
    },
    make: {
      type: String,
      required: [true, 'Vehicle make is required'],
      trim: true,
      maxlength: [60, 'Make cannot exceed 60 characters'],
    },
    model: {
      type: String,
      required: [true, 'Vehicle model is required'],
      trim: true,
      maxlength: [60, 'Model cannot exceed 60 characters'],
    },
    variant: {
      type: String,
      trim: true,
      maxlength: [60, 'Variant cannot exceed 60 characters'],
      default: '',
    },
    year: {
      type: Number,
      required: [true, 'Model year is required'],
      min: [1960, 'Year must be 1960 or later'],
      max: [new Date().getFullYear() + 2, 'Year cannot be far in the future'],
    },
    registrationNumber: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: [20, 'Registration number cannot exceed 20 characters'],
      default: '',
    },
    vehicleCategory: {
      type: String,
      enum: ['hatchback', 'sedan', 'suv', 'coupe', 'convertible', 'pickup', 'ev', 'sports'],
      default: 'sedan',
    },
    rcRegisteredColor: {
      type: String,
      trim: true,
      maxlength: [40, 'Registered color cannot exceed 40 characters'],
      default: '',
    },
    stockGroundClearanceMm: {
      type: Number,
      min: [70, 'Stock ground clearance must be at least 70 mm'],
      max: [450, 'Stock ground clearance cannot exceed 450 mm'],
      default: 155,
    },
    originalPhotos: {
      front: { type: photoAssetSchema, default: null },
      rear: { type: photoAssetSchema, default: null },
      left: { type: photoAssetSchema, default: null },
      right: { type: photoAssetSchema, default: null },
      angles45: {
        front_left_45: { type: photoAssetSchema, default: null },
        front_right_45: { type: photoAssetSchema, default: null },
        rear_left_45: { type: photoAssetSchema, default: null },
        rear_right_45: { type: photoAssetSchema, default: null },
      },
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
    toObject: {
      virtuals: true,
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  }
);

vehicleSchema.index({ owner: 1, createdAt: -1 });

vehicleSchema.virtual('captureSummary').get(function getCaptureSummary() {
  const photos = this.originalPhotos || {};
  const angles45 = photos.angles45 || {};

  const uploadedPrimaryAngles = PRIMARY_ANGLES.filter((angle) => Boolean(photos[angle]?.url));
  const missingPrimaryAngles = PRIMARY_ANGLES.filter((angle) => !photos[angle]?.url);
  const uploaded45Angles = OPTIONAL_45_ANGLES.filter((angle) => Boolean(angles45[angle]?.url));

  return {
    requiredPrimaryAngles: PRIMARY_ANGLES,
    uploadedPrimaryAngles,
    missingPrimaryAngles,
    uploaded45Angles,
    isBaseCaptureComplete: missingPrimaryAngles.length === 0,
    totalOriginalPhotos: uploadedPrimaryAngles.length + uploaded45Angles.length,
  };
});

export const Vehicle = mongoose.model('Vehicle', vehicleSchema);
