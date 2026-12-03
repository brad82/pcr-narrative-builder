import type { Field } from '../../engine/types';
import { common as c, protocol, step } from '../protocol';

// CSP Patroller's Manual 2022: ch. 6 (BLS), 7 (AED), 16 (medical conditions).
// Clinical wording is a first draft: check against the manual and your area's protocols.

const RESUS = ['Resuscitation'];
const MED = ['Medical'];

const age: Field = {
  id: 'age',
  label: 'Patient',
  type: 'select',
  options: [
    { value: 'adult', label: 'Adult' },
    { value: 'child', label: 'Child' },
    { value: 'infant', label: 'Infant' },
  ],
};

// ---------- Resuscitation (ch. 6, 7) ----------

export const cpr = protocol({
  id: 'tx-cpr',
  title: 'CPR',
  path: RESUS,
  keywords: ['cardiac arrest', 'compressions', 'resuscitation', 'bls', 'no pulse'],
  lead: '[{age} ]CPR started',
  loadAndGo: 'always',
  fields: [
    age,
    {
      id: 'ratio',
      label: 'Ratio',
      type: 'select',
      options: [
        { value: '30:2', label: '30:2', phrase: '30:2' },
        { value: '15:2', label: '15:2 (2-rescuer child)', phrase: '15:2' },
        { value: 'compOnly', label: 'Compressions only', phrase: 'compressions only' },
      ],
      default: '30:2',
    },
    { id: 'cycles', label: 'Duration', type: 'number', unit: ' min' },
    {
      id: 'outcome',
      label: 'Outcome',
      type: 'select',
      options: [
        { value: 'rosc', label: 'Pulse returned', phrase: 'a pulse returned' },
        { value: 'handover', label: 'Handed to EMS', phrase: 'care was handed over to EMS with CPR ongoing' },
        { value: 'stopped', label: 'Stopped (exhausted / declared)', phrase: 'CPR was stopped' },
      ],
    },
  ],
  steps: [
    step('check', 'Unresponsive, no normal breathing', 'patient unresponsive with absent or abnormal breathing and no definite pulse within 10 seconds'),
    step('rate', '100–120/min', 'compressions at 100 to 120 per minute with full recoil'),
    step('pulse', 'Pulse checks q2min', 'pulse checked every 2 minutes'),
    step('aed', 'AED used', 'AED applied as soon as available'),
    step('swap', 'Rescuers swapped q2min', 'compressors swapped every 2 minutes', false),
    step('barrier', 'Barrier device', 'breaths given with a barrier device or BVM', false),
  ],
  narrative: ['CPR at a ratio of {ratio}[ for {cycles}].', 'Outcome: {outcome}.'],
});

export const aed = protocol({
  id: 'tx-aed',
  title: 'AED',
  path: RESUS,
  keywords: ['defibrillator', 'defib', 'shock', 'cardiac arrest'],
  lead: 'AED applied',
  loadAndGo: 'always',
  fields: [
    { id: 'shocks', label: 'Shocks delivered', type: 'number' },
    {
      id: 'pads',
      label: 'Pads',
      type: 'select',
      options: [
        { value: 'adult', label: 'Adult', phrase: 'adult pads' },
        { value: 'paeds', label: 'Pediatric', phrase: 'pediatric pads' },
        { value: 'ap', label: 'Adult, front & back', phrase: 'adult pads front and back (child)' },
      ],
    },
  ],
  steps: [
    step('cprUntil', 'CPR until ready', 'CPR continued until pads placed and analysis began'),
    step('dried', 'Chest dried/prepped', 'chest exposed and dried'),
    step('clear', 'All clear for analysis', 'everyone cleared for analysis and shock'),
    step('resume', 'CPR resumed at once', 'compressions resumed immediately after each shock or no-shock advisory'),
    step('patch', 'Med patch removed', 'medication patch removed from pad site', false),
    step('stopped', 'Toboggan stopped', 'toboggan or vehicle stopped for analysis', false),
  ],
  narrative: ['[{shocks} shock(s) delivered]', 'AED used with {pads}.'],
});

export const rescueBreathing = protocol({
  id: 'tx-ar',
  title: 'Rescue Breathing (AR)',
  path: RESUS,
  keywords: ['artificial respiration', 'ar', 'bvm', 'ventilation', 'respiratory arrest', 'pocket mask'],
  lead: '[{age} ]rescue breathing given',
  loadAndGo: 'always',
  fields: [
    age,
    {
      id: 'device',
      label: 'Device',
      type: 'select',
      options: [
        { value: 'mask', label: 'Pocket mask', phrase: 'a pocket mask' },
        { value: 'bvm', label: 'BVM', phrase: 'a BVM' },
        { value: 'barrier', label: 'Face shield', phrase: 'a face shield' },
      ],
    },
  ],
  steps: [
    step('pulse', 'Pulse present', 'pulse present with absent or inadequate breathing'),
    step('rate', 'Correct rate', 'one breath every 5 to 6 seconds (adult) or 2 to 3 seconds (child/infant)'),
    step('rise', 'Chest rise seen', 'each breath over 1 second with visible chest rise'),
    c.o2(false),
  ],
  narrative: ['Ventilated using {device}.'],
});

export const choking = protocol({
  id: 'tx-choking',
  title: 'Choking',
  path: RESUS,
  keywords: ['airway obstruction', 'fbao', 'heimlich', 'abdominal thrusts', 'back blows'],
  lead: 'Treated for {severity|choking}',
  fields: [
    age,
    {
      id: 'severity',
      label: 'Choking',
      type: 'select',
      options: [
        { value: 'partial', label: 'Partial', phrase: 'partial choking' },
        { value: 'complete', label: 'Complete', phrase: 'complete choking' },
      ],
    },
    {
      id: 'outcome',
      label: 'Outcome',
      type: 'select',
      options: [
        { value: 'cleared', label: 'Cleared', phrase: 'object expelled and normal breathing restored' },
        { value: 'unresponsive', label: 'Became unresponsive', phrase: 'patient became unresponsive and CPR was started' },
      ],
    },
  ],
  steps: [
    step('cough', 'Encouraged to cough', 'encouraged to cough', false),
    step('back', 'Back blows', 'back blows given', false),
    step('abdo', 'Abdominal thrusts', 'abdominal thrusts given', false),
    step('chest', 'Chest thrusts', 'chest thrusts given', false),
    step('mouth', 'Mouth checked', 'mouth checked every 30 compressions', false),
    c.ems(false),
    c.vitals(),
  ],
  stepsHint: 'Partial: encourage coughing only, no thrusts or blows',
  narrative: ['Outcome: {outcome}.'],
});

export const drowning = protocol({
  id: 'tx-drowning',
  title: 'Drowning',
  path: RESUS,
  keywords: ['submersion', 'water', 'near drowning', 'creek', 'pond'],
  lead: 'Treated for drowning',
  loadAndGo: 'always',
  steps: [
    step('breaths', '2 rescue breaths first', 'two rescue breaths given before compressions', false),
    step('cpr', 'CPR', 'CPR performed', false),
    step('side', 'Turned for vomit', 'turned on side to clear vomit', false),
    step('hypothermia', 'Treated for hypothermia', 'treated for hypothermia with dry clothes and blankets'),
    step('monitor', 'Resp/pulse/LOC monitored', 'respirations, pulse and LOC monitored'),
  ],
});

export const unresponsive = protocol({
  id: 'tx-unresponsive',
  title: 'Unresponsive Patient',
  path: RESUS,
  keywords: ['unconscious', 'loc', 'altered', 'avpu', 'recovery position', 'jaw thrust'],
  lead: 'Unresponsive patient managed',
  loadAndGo: 'always',
  steps: [
    step('shake', 'Shout & shake', 'shouted to and gently shaken'),
    step('opened', 'Airway opened', 'airway opened'),
    step('breathing', 'Breathing checked ≤10 s', 'breathing checked for no more than 10 seconds'),
    step('jaw', 'Jaw thrust', 'airway kept open with a jaw thrust (spine not cleared)', false),
    step('headtilt', 'Head tilt-chin lift', 'airway kept open with a head tilt-chin lift', false),
    c.recovery(),
    step('cause', 'Cause sought', 'cause of unresponsiveness sought'),
    c.medicalert(),
    c.o2(),
    step('monitor', 'Vitals & LOC recorded', 'vital signs and LOC monitored and recorded'),
    c.npo(),
  ],
});

// ---------- Medical (ch. 16) ----------

export const anaphylaxis = protocol({
  id: 'tx-anaphylaxis',
  title: 'Anaphylaxis',
  path: MED,
  keywords: ['allergy', 'allergic reaction', 'epipen', 'allerject', 'hives', 'swelling'],
  lead: 'Treated for anaphylaxis',
  loadAndGo: 'if',
  steps: [
    c.ems(),
    step('epi', 'Epinephrine assisted', 'patient assisted with epinephrine auto-injector (see Epinephrine block)'),
    c.vitals(),
    c.o2(),
    c.ventilate(),
    c.shock(),
    step('injector', 'Used injector sent', 'used injector sent with the patient'),
  ],
  stepsHint: 'Record the dose in the Epinephrine Auto-Injector block',
});

export const asphyxia = protocol({
  id: 'tx-asphyxia',
  title: 'Asphyxia',
  path: MED,
  keywords: ['suffocation', 'tree well', 'avalanche', 'burial', 'cyanosis'],
  lead: 'Treated for asphyxia',
  loadAndGo: 'always',
  steps: [
    step('clearAir', 'Moved to clear air', 'moved to clear air'),
    c.airway(),
    c.o2(),
    c.ventilate(),
    c.vitals(),
  ],
});

export const asthma = protocol({
  id: 'tx-asthma',
  title: 'Asthma Attack',
  path: MED,
  keywords: ['asthma', 'wheeze', 'inhaler', 'puffer', 'ventolin', 'salbutamol', 'breathing difficulty'],
  lead: 'Treated for asthma attack',
  steps: [
    step('trigger', 'Away from trigger', 'moved away from triggers'),
    step('sitting', 'Sitting, clothing loosened', 'sat up in a comfortable position with clothing loosened'),
    c.reassure(),
    c.airway(),
    c.o2High(),
    step('inhaler', 'Own inhaler assisted', "assisted with the patient's own inhaler (see Inhaler block)", false),
    c.referral(false),
    c.ems(false),
  ],
  stepsHint: 'Activate EMS if no inhaler, inhaler not working, or severe distress',
});

export const angina = protocol({
  id: 'tx-angina',
  title: 'Angina',
  path: MED,
  keywords: ['chest pain', 'cardiac', 'nitro', 'nitroglycerin', 'gtn'],
  lead: 'Treated for angina',
  loadAndGo: 'if',
  steps: [
    step('nitro', 'Own nitro assisted', "assisted with the patient's own nitroglycerin (see Nitroglycerin block)", false),
    step('rest', 'Kept at rest', 'kept at rest'),
    c.o2(),
    c.history(),
    c.medicalert(),
    c.vitals(),
  ],
  stepsHint: 'Load and Go if no improvement with medication or worsening',
});

export const heartAttack = protocol({
  id: 'tx-heart-attack',
  title: 'Heart Attack',
  path: MED,
  keywords: ['mi', 'myocardial infarction', 'chest pain', 'cardiac', 'acs', 'aspirin'],
  lead: 'Treated for suspected heart attack',
  loadAndGo: 'always',
  fields: [
    {
      id: 'loc',
      label: 'Patient',
      type: 'select',
      options: [
        { value: 'conscious', label: 'Conscious' },
        { value: 'unresponsive', label: 'Unresponsive' },
      ],
    },
  ],
  steps: [
    step('asa', 'ASA chewed', 'chewable ASA given (see ASA block)', false),
    step('aed', 'AED at hand', 'AED brought to the patient'),
    step('semi', 'Semi-sitting', 'placed semi-sitting in a position of comfort'),
    step('noexert', 'No exertion', 'not allowed to exert themselves'),
    c.o2(),
    step('calm', 'Kept calm & still', 'kept calm and still'),
    step('loosen', 'Clothing loosened', 'restrictive clothing loosened'),
    c.history(),
    c.medicalert(),
    c.vitals(),
    step('warm', 'Warm, not overheated', 'kept warm without overheating'),
  ],
  findings: ['Patient {loc}.'],
});

export const stroke = protocol({
  id: 'tx-stroke',
  title: 'Stroke',
  path: MED,
  keywords: ['cva', 'tia', 'fast', 'facial droop', 'slurred speech', 'weakness'],
  lead: 'Treated for suspected stroke',
  loadAndGo: 'always',
  fields: [
    {
      id: 'fast',
      label: 'FAST findings',
      type: 'multiselect',
      options: [
        { value: 'face', label: 'Facial droop', phrase: 'facial drooping' },
        { value: 'arm', label: 'Arm weakness' },
        { value: 'speech', label: 'Speech difficulty', phrase: 'speech difficulty' },
      ],
    },
    { id: 'onset', label: 'Symptom onset', type: 'time' },
  ],
  steps: [
    c.airway(),
    c.o2(),
    c.reassure(),
    step('calm', 'Kept calm', 'kept calm'),
    c.vitals(),
    c.npo(),
  ],
  findings: ['FAST positive for {fast}.', 'Symptom onset at {onset}.'],
});

export const hypoglycemia = protocol({
  id: 'tx-hypoglycemia',
  title: 'Hypoglycemia',
  path: MED,
  keywords: ['diabetes', 'diabetic', 'low blood sugar', 'hypo', 'glucose', 'sugar'],
  lead: 'Treated for hypoglycemia',
  loadAndGo: 'if',
  fields: [{ id: 'bgl', label: 'Blood glucose (own meter)', type: 'number', unit: ' mmol/L' }],
  steps: [
    c.medicalert(),
    step('glucose', '15–20 g glucose', 'assisted to take 15 to 20 g of glucose (see Oral Glucose block)'),
    step('repeat', 'Repeated at 15 min', 'glucose repeated after 15 minutes for ongoing symptoms', false),
    c.vitals(),
    c.transport(),
  ],
  stepsHint: 'Unresponsive diabetic: Load and Go, nothing by mouth',
  findings: ["Blood glucose {bgl} on the patient's own meter."],
});

export const hyperglycemia = protocol({
  id: 'tx-hyperglycemia',
  title: 'Hyperglycemia',
  path: MED,
  keywords: ['diabetes', 'diabetic', 'high blood sugar', 'dka', 'fruity breath'],
  lead: 'Treated for suspected hyperglycemia',
  steps: [
    step('sugarIfUnsure', 'Given sugar (unsure)', 'given sugar as type of diabetic emergency was unclear', false),
    c.vitals(),
    c.transport(),
  ],
  stepsHint: 'If unsure whether high or low, treat as hypoglycemia',
});

export const seizure = protocol({
  id: 'tx-seizure',
  title: 'Seizure',
  path: MED,
  keywords: ['epilepsy', 'convulsion', 'fit', 'tonic clonic', 'status epilepticus'],
  lead: 'Seizure managed',
  loadAndGo: 'if',
  fields: [
    { id: 'start', label: 'Seizure start', type: 'time' },
    { id: 'stop', label: 'Seizure stop', type: 'time' },
  ],
  steps: [
    step('laid', 'Laid down', 'laid down'),
    step('protect', 'Protected from harm', 'nearby hazards removed; patient not restrained'),
    step('head', 'Head padded', 'head padded, glasses removed and neck clothing loosened'),
    step('nothingInMouth', 'Nothing in mouth', 'nothing placed in the mouth'),
    c.recovery(true),
    c.ventilate(),
    c.medicalert(),
    step('family', 'Family/caregiver asked', 'family or caregiver asked about history and anti-seizure medication', false),
    c.ems(false),
    c.reassure(),
    step('dignity', 'Dignity protected', "bystanders moved on and patient's dignity protected"),
    step('cool', 'Child cooled', 'child checked for fever and cooled', false),
  ],
  stepsHint: 'EMS: injured, first seizure, over 5 minutes, or repeated. Status epilepticus is Load and Go',
  findings: ['Seizure[ from {start}][ to {stop}].'],
});

export const hyperventilation = protocol({
  id: 'tx-hyperventilation',
  title: 'Hyperventilation',
  path: MED,
  keywords: ['panic', 'anxiety', 'rapid breathing', 'carpopedal'],
  lead: 'Treated for hyperventilation',
  steps: [
    step('calm', 'Calmed & reassured', 'calmed and reassured'),
    step('explained', 'Explained', 'explained what was happening'),
    step('coached', 'Breathing coached', 'breathing slowed by mirroring the patroller'),
    c.o2(false),
  ],
  stepsHint: 'No paper bag or re-breathing',
});

export const presyncope = protocol({
  id: 'tx-presyncope',
  title: 'Fainting (Syncope)',
  path: MED,
  keywords: ['faint', 'syncope', 'presyncope', 'vasovagal', 'dizzy', 'lightheaded'],
  lead: 'Treated for {stage|presyncope}',
  fields: [
    {
      id: 'stage',
      label: 'Presentation',
      type: 'select',
      options: [
        { value: 'pre', label: 'Feeling faint', phrase: 'presyncope' },
        { value: 'syncope', label: 'Fainted', phrase: 'syncope' },
      ],
    },
  ],
  steps: [
    step('position', 'Sat or laid down', 'assisted into a safe sitting or lying position'),
    step('counter', 'Counter-pressure manoeuvres', 'coached through physical counter-pressure manoeuvres'),
    step('injuries', 'Checked for fall injuries', 'checked for injuries from the fall', false),
    c.ems(false),
  ],
  stepsHint: 'EMS if no better in 1–2 minutes, or worse/recurring',
});

export const autonomicDysreflexia = protocol({
  id: 'tx-autonomic-dysreflexia',
  title: 'Autonomic Dysreflexia',
  path: MED,
  keywords: ['spinal cord injury', 'sci', 'adaptive', 'sit ski', 'paraplegic', 'disability'],
  lead: 'Treated for autonomic dysreflexia',
  loadAndGo: 'always',
  steps: [
    c.vitals(),
    step('loosen', 'Clothing loosened', 'restrictive clothing loosened'),
    step('stimulus', 'Painful stimulus removed', 'painful stimulus removed'),
    step('cause', 'Bladder/bowel checked', 'cause sought, bladder and bowel first, with consent'),
    step('sitting', 'Treated sitting up', 'treated sitting up'),
    step('quiet', 'Warm & quiet', 'kept in warm, quiet surroundings'),
  ],
});

/** Picker order. */
export const ORDER = [cpr, aed, rescueBreathing, choking, drowning, unresponsive, anaphylaxis, asphyxia, asthma, angina, heartAttack, stroke, hypoglycemia, hyperglycemia, seizure, hyperventilation, presyncope, autonomicDysreflexia];
