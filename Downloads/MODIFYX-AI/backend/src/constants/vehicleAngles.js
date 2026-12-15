export const PRIMARY_ANGLES = ['front', 'rear', 'left', 'right'];

export const OPTIONAL_45_ANGLES = [
  'front_left_45',
  'front_right_45',
  'rear_left_45',
  'rear_right_45',
];

export const ALL_VEHICLE_ANGLES = [...PRIMARY_ANGLES, ...OPTIONAL_45_ANGLES];

export const ANGLE_METADATA = {
  front: {
    key: 'front',
    category: 'primary',
    required: true,
    label: 'Front View (0°)',
    description: 'Head-on front fascia, bumper, splitter, headlights, and fog lamps.',
  },
  rear: {
    key: 'rear',
    category: 'primary',
    required: true,
    label: 'Rear View (180°)',
    description: 'Rear bumper, diffuser, exhaust tips, tail lamps, and rear spoiler.',
  },
  left: {
    key: 'left',
    category: 'primary',
    required: true,
    label: 'Left Profile (270°)',
    description: 'Driver/left full side profile, alloys, tyres, brake calipers, side skirts, and ride height.',
  },
  right: {
    key: 'right',
    category: 'primary',
    required: true,
    label: 'Right Profile (90°)',
    description: 'Right full side profile, wheel stance, ground clearance, roof line, and side glazing.',
  },
  front_left_45: {
    key: 'front_left_45',
    category: 'optional_45',
    required: false,
    label: 'Front-Left 45°',
    description: 'Three-quarter front-left capture bridging fascia, hood, fender, and front wheel.',
  },
  front_right_45: {
    key: 'front_right_45',
    category: 'optional_45',
    required: false,
    label: 'Front-Right 45°',
    description: 'Three-quarter front-right capture bridging fascia, fender, and side aero.',
  },
  rear_left_45: {
    key: 'rear_left_45',
    category: 'optional_45',
    required: false,
    label: 'Rear-Left 45°',
    description: 'Three-quarter rear-left capture bridging quarter panel, wing, and diffuser.',
  },
  rear_right_45: {
    key: 'rear_right_45',
    category: 'optional_45',
    required: false,
    label: 'Rear-Right 45°',
    description: 'Three-quarter rear-right capture bridging quarter panel, spoiler, and rear stance.',
  },
};
