export const GCS_SCALE = {
  e: {
    label: 'Eyes',
    options: [
      [4, 'Spontaneous'],
      [3, 'To voice'],
      [2, 'To pain'],
      [1, 'None'],
    ],
  },
  v: {
    label: 'Verbal',
    options: [
      [5, 'Oriented'],
      [4, 'Confused'],
      [3, 'Inappropriate words'],
      [2, 'Incomprehensible sounds'],
      [1, 'None'],
    ],
  },
  m: {
    label: 'Motor',
    options: [
      [6, 'Obeys commands'],
      [5, 'Localizes pain'],
      [4, 'Withdraws from pain'],
      [3, 'Abnormal flexion'],
      [2, 'Extension'],
      [1, 'None'],
    ],
  },
} as const;
