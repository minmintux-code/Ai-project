import mongoose from 'mongoose';
import { MODIFICATION_CATALOG } from '../constants/modificationSpecs.js';
import { ALL_VEHICLE_ANGLES } from '../constants/vehicleAngles.js';

const modifiedPhotoSchema = new mongoose.Schema(
  {
    angle: {
      type: String,
      enum: ALL_VEHICLE_ANGLES,
      required: true,
    },
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    sourceOriginalUrl: { type: String, required: true },
    sourceOriginalPublicId: { type: String, required: true },
    provider: { type: String, required: true },
    model: { type: String, default: '' },
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AiGenerationJob',
      default: null,
    },
    promptUsed: { type: String, default: '' },
    generatedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const modificationsSchema = new mongoose.Schema(
  {
    alloys: {
      style: { type: String, enum: MODIFICATION_CATALOG.alloys.styles, default: 'stock' },
      finish: { type: String, enum: MODIFICATION_CATALOG.alloys.finishes, default: 'gloss_silver' },
      diameterInches: {
        type: Number,
        min: MODIFICATION_CATALOG.alloys.diameterRangeInches.min,
        max: MODIFICATION_CATALOG.alloys.diameterRangeInches.max,
        default: 17,
      },
      widthInches: { type: Number, min: 5, max: 14, default: 7.5 },
      offsetMm: { type: Number, min: -40, max: 65, default: 40 },
      color: { type: String, trim: true, default: 'Metallic Silver' },
    },
    tyres: {
      brand: { type: String, trim: true, default: 'OEM' },
      profile: { type: String, enum: MODIFICATION_CATALOG.tyres.profiles, default: 'stock' },
      widthMm: { type: Number, min: 145, max: 355, default: 215 },
      aspectRatio: { type: Number, min: 25, max: 80, default: 50 },
      diameterInches: { type: Number, min: 13, max: 24, default: 17 },
      overallDiameterDeltaPct: { type: Number, min: -15, max: 20, default: 0 },
      protrusionMm: { type: Number, min: 0, max: 120, default: 0 },
    },
    brakeCalipers: {
      kitType: { type: String, enum: MODIFICATION_CATALOG.brakeCalipers.kitTypes, default: 'stock' },
      finish: { type: String, enum: MODIFICATION_CATALOG.brakeCalipers.finishes, default: 'stock' },
      color: { type: String, trim: true, default: 'Stock Metallic' },
      colorHex: { type: String, trim: true, default: '#8E97A4' },
    },
    sideSkirts: {
      enabled: { type: Boolean, default: false },
      style: { type: String, enum: MODIFICATION_CATALOG.sideSkirts.styles, default: 'stock' },
      material: { type: String, enum: MODIFICATION_CATALOG.sideSkirts.materials, default: 'oem_abs' },
      finish: { type: String, trim: true, default: 'gloss_black' },
      protrusionMm: { type: Number, min: 0, max: 150, default: 0 },
    },
    spoilers: {
      enabled: { type: Boolean, default: false },
      type: { type: String, enum: MODIFICATION_CATALOG.spoilers.types, default: 'none' },
      material: { type: String, enum: MODIFICATION_CATALOG.spoilers.materials, default: 'oem_abs' },
      finish: { type: String, trim: true, default: 'gloss_black' },
      widthExceedsBody: { type: Boolean, default: false },
      heightMm: { type: Number, min: 0, max: 400, default: 0 },
    },
    bumpers: {
      frontStyle: { type: String, enum: MODIFICATION_CATALOG.bumpers.frontStyles, default: 'stock' },
      rearStyle: { type: String, enum: MODIFICATION_CATALOG.bumpers.rearStyles, default: 'stock' },
      material: { type: String, enum: MODIFICATION_CATALOG.bumpers.materials, default: 'oem_abs' },
      hasMetallicBullbar: { type: Boolean, default: false },
      exceedsOemDimensions: { type: Boolean, default: false },
    },
    headlights: {
      type: { type: String, enum: MODIFICATION_CATALOG.headlights.types, default: 'stock' },
      color: { type: String, enum: MODIFICATION_CATALOG.headlights.allowedColors, default: 'white' },
      colorTemperatureK: { type: Number, min: 2500, max: 12000, default: 5000 },
      tintLevel: { type: String, enum: MODIFICATION_CATALOG.headlights.tintLevels, default: 'none' },
      aisCompliant: { type: Boolean, default: true },
    },
    fogLights: {
      enabled: { type: Boolean, default: true },
      color: { type: String, enum: MODIFICATION_CATALOG.fogLights.colors, default: 'white' },
      housingType: {
        type: String,
        enum: MODIFICATION_CATALOG.fogLights.housingTypes,
        default: 'oem_bumper_recessed',
      },
      wattage: { type: Number, min: 0, max: 300, default: 35 },
    },
    roof: {
      modificationType: { type: String, enum: MODIFICATION_CATALOG.roof.modificationTypes, default: 'stock' },
      finish: { type: String, enum: MODIFICATION_CATALOG.roof.finishes, default: 'stock' },
      color: { type: String, trim: true, default: 'Body Color' },
      structuralCut: { type: Boolean, default: false },
    },
    suspension: {
      type: { type: String, enum: MODIFICATION_CATALOG.suspension.types, default: 'stock' },
      dropMm: { type: Number, min: 0, max: 150, default: 0 },
      liftMm: { type: Number, min: 0, max: 200, default: 0 },
      adjustable: { type: Boolean, default: false },
    },
    groundClearance: {
      targetMm: {
        type: Number,
        min: MODIFICATION_CATALOG.groundClearance.absoluteFloorMm,
        max: MODIFICATION_CATALOG.groundClearance.absoluteCeilingMm,
        default: 155,
      },
      stockMm: {
        type: Number,
        min: MODIFICATION_CATALOG.groundClearance.absoluteFloorMm,
        max: MODIFICATION_CATALOG.groundClearance.absoluteCeilingMm,
        default: 155,
      },
    },
    paint: {
      finishType: { type: String, enum: MODIFICATION_CATALOG.paint.finishTypes, default: 'stock' },
      primaryColorName: { type: String, trim: true, default: 'Stock' },
      primaryColorHex: { type: String, trim: true, default: '#2A2F38' },
      secondaryAccentHex: { type: String, trim: true, default: '#FF5500' },
      wrapFilm: { type: Boolean, default: false },
      matchesRcColor: { type: Boolean, default: true },
      windowTintFrontVltPct: { type: Number, min: 0, max: 100, default: 75 },
      windowTintSideVltPct: { type: Number, min: 0, max: 100, default: 60 },
      aftermarketTintFilm: { type: Boolean, default: false },
    },
    interior: {
      upholsteryMaterial: {
        type: String,
        enum: MODIFICATION_CATALOG.interior.upholsteryMaterials,
        default: 'stock',
      },
      primaryColor: { type: String, trim: true, default: 'Charcoal' },
      accentColor: { type: String, trim: true, default: 'Metallic Silver' },
      steeringWheelChanged: { type: Boolean, default: false },
      airbagPreserved: { type: Boolean, default: true },
      seatCountChanged: { type: Boolean, default: false },
    },
  },
  { _id: false }
);

const modificationProjectSchema = new mongoose.Schema(
  {
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Project owner is required'],
      index: true,
    },
    vehicle: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Vehicle',
      required: [true, 'Target vehicle is required'],
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      minlength: [2, 'Project title must be at least 2 characters'],
      maxlength: [100, 'Project title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: ['draft', 'in_progress', 'ready', 'archived'],
      default: 'draft',
    },
    modifications: {
      type: modificationsSchema,
      default: () => ({}),
    },
    modifiedPhotos: {
      type: [modifiedPhotoSchema],
      default: [],
    },
    complianceReport: {
      type: mongoose.Schema.Types.Mixed,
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

modificationProjectSchema.index({ owner: 1, vehicle: 1, updatedAt: -1 });

export const ModificationProject = mongoose.model('ModificationProject', modificationProjectSchema);
