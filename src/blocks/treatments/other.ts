import { common as c, protocol, step } from '../protocol';

// CSP Patroller's Manual 2022: ch. 18 (poisoning & substances), 19 (miscellaneous), 22 (persons with disabilities).
// Clinical wording is a first draft: check against the manual and your area's protocols.

const POISON = ['Poisoning & Substances'];
const EYES = ['Eyes, Ears & Nose'];
const SPECIAL = ['Special Situations'];
const ADAPTIVE = ['Special Situations', 'Adaptive Athletes'];

// ---------- Poisoning & substances (ch. 18) ----------

export const poisoning = protocol({
  id: 'tx-poisoning',
  title: 'Poisoning',
  path: POISON,
  keywords: ['poison', 'ingested', 'inhaled', 'carbon monoxide', 'co', 'overdose', 'toxic'],
  lead: 'Treated for {route} poisoning',
  loadAndGo: 'if',
  fields: [
    {
      id: 'route',
      label: 'Route',
      type: 'select',
      options: [
        { value: 'ingested', label: 'Ingested' },
        { value: 'inhaled', label: 'Inhaled' },
        { value: 'injected', label: 'Injected' },
        { value: 'absorbed', label: 'Skin contact', phrase: 'absorbed (skin contact)' },
      ],
    },
    { id: 'agent', label: 'Agent', type: 'text', hint: 'what, how much, how long ago' },
  ],
  steps: [
    step('removed', 'Removed from source', 'removed from the contaminated area or agent', false),
    step('ppe', 'PPE worn', 'gloves and barrier devices worn'),
    step('decon', 'Clothing off, skin washed', 'contaminated clothing removed and skin washed with copious water', false),
    step('jewelry', 'Rings/watches off', 'rings, watches and jewelry removed from the affected limb', false),
    c.airway(),
    c.o2(false),
    c.vitals(),
    step('identified', 'Agent identified', 'poisoning agent identified'),
    c.poison(),
    step('vomit', 'Vomiting induced (PCC)', 'vomiting induced as directed by poison control', false),
    step('containers', 'Containers sent', 'containers and vomitus sent with the patient', false),
  ],
  stepsHint: 'Only induce vomiting if poison control says so',
  findings: ['Suspected agent: {agent}.'],
});

export const poisonousPlant = protocol({
  id: 'tx-poison-plant',
  title: 'Poisonous Plant Contact',
  path: POISON,
  keywords: ['poison ivy', 'poison oak', 'sumac', 'urushiol', 'rash'],
  lead: 'Treated for poisonous plant contact',
  steps: [
    step('alcohol', 'Rubbing alcohol', 'exposed areas cleansed with rubbing alcohol'),
    step('water', 'Water rinse', 'rinsed with water only'),
    step('soap', 'Soap & warm water', 'washed with soap and warm water'),
    step('gear', 'Gear wiped', 'clothing and equipment wiped with alcohol and water'),
    c.ice(false),
    c.referral(false),
  ],
});

export const jellyfish = protocol({
  id: 'tx-jellyfish',
  title: 'Jellyfish Sting',
  path: POISON,
  keywords: ['jellyfish', 'sting', 'marine'],
  lead: 'Jellyfish sting treated',
  steps: [
    step('gloves', 'Gloves worn', 'gloves worn'),
    step('saltwater', 'Salt water 15 min', 'flushed with salt water for 15 minutes (no fresh water)'),
    step('scraped', 'Tentacles scraped', 'remaining tentacles scraped off with a card'),
    step('norub', 'Told not to rub', 'advised not to rub the area'),
    c.poison(),
  ],
});

export const insectSting = protocol({
  id: 'tx-insect-sting',
  title: 'Insect Sting or Tick Bite',
  path: POISON,
  keywords: ['bee', 'wasp', 'hornet', 'sting', 'tick', 'spider', 'bite'],
  lead: 'Treated for {reaction|insect sting}',
  loadAndGo: 'if',
  fields: [
    {
      id: 'reaction',
      label: 'Reaction',
      type: 'select',
      options: [
        { value: 'local', label: 'Local', phrase: 'insect sting with a local reaction' },
        { value: 'systemic', label: 'Systemic', phrase: 'insect sting with a systemic reaction' },
        { value: 'tick', label: 'Tick', phrase: 'tick bite' },
      ],
    },
  ],
  steps: [
    step('stinger', 'Stinger scraped out', 'stinger and venom sac scraped out', false),
    step('tick', 'Tick removed', 'tick removed whole with tweezers', false),
    c.ice(),
    step('cleaned', 'Cleaned & dressed', 'area cleaned and dressed', false),
    step('insect', 'Insect kept for ID', 'insect collected for identification', false),
    c.ownMeds(),
    c.transport(false),
  ],
  stepsHint: 'Systemic reaction: see Anaphylaxis; transport without delay',
});

export const snakeBite = protocol({
  id: 'tx-snake-bite',
  title: 'Snake Bite',
  path: POISON,
  keywords: ['rattlesnake', 'snake', 'envenomation', 'bite'],
  lead: 'Snake bite[ to {site}] treated',
  fields: [{ id: 'site', label: 'Site', type: 'text' }],
  steps: [
    c.reassure(),
    step('still', 'Lying still', 'kept lying down and quiet'),
    step('jewelry', 'Rings/watches off', 'rings, watches and constricting clothing removed'),
    step('cleaned', 'Bite cleaned', 'bite cleaned with soap and water or antiseptic'),
    step('splint', 'Limb splinted', 'limb splinted (no pressure bandage)'),
    step('noice', 'No ice, no alcohol', 'no ice or alcohol given'),
    c.vitals(),
    step('notify', 'Hospital notified', 'receiving facility notified for anti-venom', false),
  ],
});

export const intoxication = protocol({
  id: 'tx-intoxication',
  title: 'Intoxication',
  path: POISON,
  keywords: ['drunk', 'alcohol', 'drugs', 'substance', 'etoh', 'high'],
  lead: 'Intoxicated patient managed',
  loadAndGo: 'if',
  fields: [
    {
      id: 'loc',
      label: 'Patient',
      type: 'select',
      options: [
        { value: 'conscious', label: 'Responsive' },
        { value: 'unresponsive', label: 'Unresponsive' },
      ],
    },
    { id: 'substance', label: 'Substance', type: 'text', hint: 'what, when, how' },
  ],
  steps: [
    step('rapport', 'Rapport, calmed', 'rapport established and patient calmed', false),
    step('identified', 'Substance identified', 'substance and timing identified'),
    c.vitals(),
    step('bls', 'AR/CPR', 'basic life support given', false),
    step('bystanders', 'Bystanders questioned', 'bystanders questioned about substance and events', false),
    step('help', 'Assistance requested', 'assistance requested', false),
    step('notSleepItOff', 'Not left to sleep it off', 'not left alone to sleep it off'),
    c.transport(false),
  ],
  stepsHint: 'Unresponsive is Load and Go. Rule out head injury, stroke and hypoglycemia',
  findings: ['Patient {loc}.', 'Suspected substance: {substance}.'],
});

export const opioidOverdose = protocol({
  id: 'tx-opioid',
  title: 'Opioid Overdose',
  path: POISON,
  keywords: ['opioid', 'fentanyl', 'heroin', 'naloxone', 'narcan', 'overdose', 'pinpoint pupils'],
  lead: 'Treated for suspected opioid overdose',
  loadAndGo: 'always',
  steps: [
    step('cpr', 'AR/CPR started', 'AR/CPR started without delay'),
    step('naloxone', 'Naloxone given', 'naloxone given (see Naloxone block)', false),
    c.recovery(),
    step('o2', 'O₂ if SpO₂ <94%', 'oxygen given for SpO2 below 94%', false),
    step('monitor', 'Monitored until EMS', 'stayed with patient and monitored until EMS handover'),
  ],
});

export const cannabis = protocol({
  id: 'tx-cannabis',
  title: 'Cannabis Overuse',
  path: POISON,
  keywords: ['cannabis', 'marijuana', 'weed', 'edible', 'thc'],
  lead: 'Treated for cannabis overuse',
  steps: [
    step('protect', 'Protected from injury', 'protected from injury'),
    step('rest', 'Rested', 'rested'),
    step('hydrate', 'Hydrated', 'given fluids'),
    c.referral(false),
  ],
});

// ---------- Eyes, ears & nose (ch. 19) ----------

export const eyeForeignBody = protocol({
  id: 'tx-eye-fb',
  title: 'Eye: Foreign Body',
  path: EYES,
  keywords: ['eye', 'grit', 'speck', 'something in eye'],
  lead: '{type|Foreign body} in {side|eye} treated',
  fields: [
    {
      id: 'type',
      label: 'Object',
      type: 'select',
      options: [
        { value: 'loose', label: 'Loose', phrase: 'Loose foreign body' },
        { value: 'embedded', label: 'Embedded', phrase: 'Embedded object' },
      ],
    },
    {
      id: 'side',
      label: 'Eye',
      type: 'select',
      options: [
        { value: 'left', label: 'Left', phrase: 'the left eye' },
        { value: 'right', label: 'Right', phrase: 'the right eye' },
      ],
    },
  ],
  steps: [
    step('norub', 'Told not to rub', 'advised not to rub the eye'),
    step('hands', 'Hands washed', 'hands washed before examining'),
    step('lid', 'Upper lid over lower', 'upper lid drawn over lower lid', false),
    step('lower', 'Removed from lower lid', 'removed from under the lower lid with a swab', false),
    step('upper', 'Upper lid everted', 'upper lid everted and object removed', false),
    step('covered', 'Eye covered', 'eye covered with a dressing', false),
    c.transport(false),
  ],
  stepsHint: 'Embedded: do not remove; cover and transport',
});

export const eyeBurn = protocol({
  id: 'tx-eye-burn',
  title: 'Eye: Chemical or Thermal Burn',
  path: EYES,
  keywords: ['eye', 'chemical', 'splash', 'burn', 'eyelid'],
  lead: '{type|Eye burn} treated',
  loadAndGo: 'if',
  fields: [
    {
      id: 'type',
      label: 'Burn',
      type: 'select',
      options: [
        { value: 'chemical', label: 'Chemical', phrase: 'Chemical eye burn' },
        { value: 'thermal', label: 'Thermal (lids)', phrase: 'Thermal eyelid burn' },
      ],
    },
  ],
  steps: [
    step('flush', 'Flushed 20–30 min', 'eye flushed with water or saline for 20 to 30 minutes', false),
    step('lids', 'Lids held open', 'eyelids held open for flushing', false),
    step('enroute', 'Flushed en route', 'flushing continued en route', false),
    step('moist', 'Moist dressing', 'moist sterile dressing applied'),
    c.transport(),
  ],
});

export const eyeLaceration = protocol({
  id: 'tx-eye-laceration',
  title: 'Eye: Lacerated Eyelid or Eyeball',
  path: EYES,
  keywords: ['eye', 'eyelid', 'eyeball', 'globe', 'cut'],
  lead: 'Lacerated {part|eye} treated',
  fields: [
    {
      id: 'part',
      label: 'Injury',
      type: 'select',
      options: [
        { value: 'lid', label: 'Eyelid', phrase: 'eyelid' },
        { value: 'ball', label: 'Eyeball', phrase: 'eyeball' },
      ],
    },
  ],
  steps: [
    step('upward', 'Pressure up on forehead', 'pressure applied upward against the forehead', false),
    step('noPressure', 'No pressure on eyeball', 'no pressure applied to the eyeball'),
    step('noRemove', 'Object not removed', 'protruding object not removed', false),
    step('padded', 'Padded around eye', 'padded around the eye and covered with a dressing', false),
    step('transport', 'Medical aid immediately', 'transported to medical aid immediately'),
  ],
});

export const snowBlindness = protocol({
  id: 'tx-snow-blindness',
  title: 'Eye: Snow Blindness / Flash Burn',
  path: EYES,
  keywords: ['snow blindness', 'solar keratitis', 'flash burn', 'uv', 'eye', 'photokeratitis'],
  lead: 'Treated for {type|snow blindness}',
  fields: [
    {
      id: 'type',
      label: 'Cause',
      type: 'select',
      options: [
        { value: 'snow', label: 'Snow/sun', phrase: 'snow blindness (solar keratitis)' },
        { value: 'flash', label: 'Flash (welding etc.)', phrase: 'flash burn to the eyes' },
      ],
    },
  ],
  steps: [
    step('shade', 'Shaded, seated', 'moved to a shaded, cool place and seated'),
    step('norub', 'Told not to rub', 'advised not to rub the eyes'),
    step('contacts', 'Contacts removed', 'contact lenses removed', false),
    step('flush', 'Flushed', 'eyes flushed with saline from inner to outer corner'),
    step('compress', 'Cool compress', 'cool compress applied'),
    step('cover', 'Dark glasses / covered', 'advised to wear dark glasses or eyes covered'),
    c.referral(),
  ],
  stepsHint: 'Advise care if symptoms last over a day or worsen',
});

export const earNose = protocol({
  id: 'tx-ear-nose',
  title: 'Ear or Nose Problem',
  path: EYES,
  keywords: ['earache', 'ear', 'nose', 'foreign body'],
  lead: 'Treated for {type|ear or nose problem}',
  fields: [
    {
      id: 'type',
      label: 'Problem',
      type: 'select',
      options: [
        { value: 'earache', label: 'Earache' },
        { value: 'fbEar', label: 'Object in ear', phrase: 'foreign body in the ear' },
        { value: 'fbNose', label: 'Object in nose', phrase: 'foreign body in the nose' },
      ],
    },
  ],
  steps: [step('noblow', 'Told not to blow nose', 'advised not to blow the nose', false), c.referral()],
});

// ---------- Special situations (ch. 19, 22) ----------

export const abdominalPain = protocol({
  id: 'tx-abdominal-pain',
  title: 'Abdominal Pain (non-trauma)',
  path: SPECIAL,
  keywords: ['abdomen', 'stomach', 'belly', 'swallowed object'],
  lead: 'Non-traumatic abdominal pain managed',
  steps: [c.npo(), c.comfort(), c.vitals(), c.referral()],
});

export const childbirth = protocol({
  id: 'tx-childbirth',
  title: 'Childbirth',
  path: SPECIAL,
  keywords: ['labour', 'labor', 'delivery', 'pregnant', 'baby', 'birth'],
  lead: 'Assisted with childbirth',
  loadAndGo: 'if',
  fields: [
    { id: 'born', label: 'Time of birth', type: 'time' },
    { id: 'placenta', label: 'Placenta delivered', type: 'time' },
  ],
  steps: [
    step('privacy', 'Privacy, gloves', 'privacy ensured and gloves worn'),
    step('position', 'Left side / position of choice', 'mother positioned on her left side or preferred position'),
    step('towels', 'Clean towels under', 'clean absorbent material placed under the mother'),
    step('support', 'Head supported', "baby's head supported during delivery"),
    step('cord', 'Cord checked at neck', 'cord checked at the neck', false),
    step('wrapped', 'Baby dried & wrapped', 'baby wrapped and placed on mother with head lowered; cord not cut'),
    step('warm', 'Baby kept warm', 'baby kept warm'),
    step('bagged', 'Placenta bagged', 'placenta bagged and taken to hospital', false),
  ],
  stepsHint: 'Transport unless the baby is crowning',
  narrative: ['Baby born at {born}.', 'Placenta delivered at {placenta}.'],
});

export const miscarriage = protocol({
  id: 'tx-miscarriage',
  title: 'Miscarriage',
  path: SPECIAL,
  keywords: ['pregnancy', 'bleeding', 'vaginal bleeding'],
  lead: 'Treated for suspected miscarriage',
  steps: [
    step('rest', 'Rested & reassured', 'kept at rest and reassured'),
    c.npo(),
    step('shock', 'Watched for shock', 'observed for signs of shock'),
    c.warm(),
    step('preserved', 'Tissue preserved', 'clots and tissue preserved and sent with the patient'),
    step('transport', 'Transported immediately', 'transported to medical aid immediately'),
  ],
});

export const mentalHealth = protocol({
  id: 'tx-mental-health',
  title: 'Mental Health Emergency',
  path: SPECIAL,
  keywords: ['mental health', 'crisis', 'suicidal', 'suicide', 'panic', 'psych'],
  lead: 'Mental health emergency managed',
  steps: [
    step('stayed', 'Stayed with person', 'stayed with the person'),
    c.ems(false),
    step('hotline', 'Crisis line called', 'crisis line contacted (Canada 1-833-456-4566)', false),
    step('referred', 'Referred', 'advised to contact their doctor, EFAP or a mental health helpline', false),
  ],
});

export const decompression = protocol({
  id: 'tx-decompression',
  title: 'Decompression Illness',
  path: SPECIAL,
  keywords: ['dcs', 'bends', 'diving', 'scuba', 'gas embolism'],
  lead: 'Treated for suspected decompression illness',
  loadAndGo: 'always',
  steps: [c.o2High(), c.vitals()],
  stepsHint: 'EMS for any neuro, breathing or chest symptoms within 1 hour of a dive',
});

export const coldLimb = protocol({
  id: 'tx-cold-limb',
  title: 'Cold Paralyzed Limb',
  path: ADAPTIVE,
  keywords: ['thermoregulation', 'paralysis', 'sit ski', 'spinal cord injury', 'adaptive', 'disability'],
  lead: 'Cold paralyzed limb managed',
  steps: [
    step('adjust', 'Limb adjusted', 'affected limb adjusted'),
    step('compare', 'Left/right compared', 'left and right limbs compared'),
    step('rewarm', 'Gently rewarmed', 'gently rewarmed'),
  ],
});

export const spasticity = protocol({
  id: 'tx-spasticity',
  title: 'Spasticity',
  path: ADAPTIVE,
  keywords: ['spasm', 'cerebral palsy', 'cp', 'adaptive', 'disability'],
  lead: 'Spasticity managed',
  steps: [
    step('stimulus', 'Stimulus treated', 'triggering stimulus found and treated'),
    step('slow', 'Slow, careful handling', 'handled slowly and carefully'),
    step('padding', 'Padded, not splinted', 'padded instead of splinted', false),
    c.comfort(),
    c.reassure(),
  ],
});

export const pressureSore = protocol({
  id: 'tx-pressure-sore',
  title: 'Pressure Sore',
  path: ADAPTIVE,
  keywords: ['pressure sore', 'pressure ulcer', 'skin', 'prosthetic', 'adaptive', 'disability'],
  lead: 'Pressure sore[ on {site}] managed',
  fields: [{ id: 'site', label: 'Site', type: 'text' }],
  steps: [
    step('removed', 'Cause removed', 'offending object removed'),
    step('protected', 'Skin protected', 'skin protected from further abrasion'),
    step('padded', 'Non-stick padding', 'padded with sterile non-stick dressings'),
    step('blisters', 'Blisters intact', 'blisters left intact'),
  ],
});

/** Picker order. */
export const ORDER = [poisoning, poisonousPlant, jellyfish, insectSting, snakeBite, intoxication, opioidOverdose, cannabis, eyeForeignBody, eyeBurn, eyeLaceration, snowBlindness, earNose, abdominalPain, childbirth, miscarriage, mentalHealth, decompression, coldLimb, spasticity, pressureSore];
