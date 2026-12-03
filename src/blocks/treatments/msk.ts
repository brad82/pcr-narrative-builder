import { siteField } from '../options';
import { common as c, protocol, step } from '../protocol';

// CSP Patroller's Manual 2022: ch. 14 (fractures, dislocations, soft tissue) and 15 (stabilizing by site).
// Clinical wording is a first draft: check against the manual and your area's protocols.

const MSK = ['Musculoskeletal'];
const SITE = ['Musculoskeletal', 'Splinting by Site'];

const painScores = [
  { id: 'painBefore', label: 'Pain before', type: 'number', unit: '/10', scale: { min: 0, max: 10 } },
  { id: 'painAfter', label: 'Pain after', type: 'number', unit: '/10', scale: { min: 0, max: 10 } },
] as const;
const painSentence = 'Pain[ {painBefore} before][ and {painAfter} after] realignment.';

const transportBandage = (shoulder: 'back' | 'forward') =>
  step(
    'transportBandage',
    'Transportation bandage',
    `arm secured to the body with a transportation bandage, rolling the shoulder ${shoulder}`,
  );

// ---------- General (ch. 14) ----------

export const fracture = protocol({
  id: 'tx-fracture',
  title: 'Limb Fracture (general)',
  path: MSK,
  keywords: ['fracture', 'broken', 'realign', 'inline traction', 'open fracture', 'deformity'],
  lead: '{site|Limb} fracture managed',
  loadAndGo: 'if',
  fields: [
    siteField(),
    {
      id: 'kind',
      label: 'Fracture',
      type: 'select',
      options: [
        { value: 'closed', label: 'Closed' },
        { value: 'open', label: 'Open' },
      ],
    },
    ...painScores,
  ],
  steps: [
    step('skin', 'Skin checked', 'skin checked for breaks'),
    c.pmsBefore(),
    step('traction', 'Inline traction', 'gentle inline traction applied'),
    step('realign', 'Deformity realigned', 'deformity realigned toward anatomical position', false),
    step('asfound', 'Splinted as found', 'splinted in the position of comfort (could not realign)', false),
    step('wound', 'Wound dressed', 'open wound covered with sterile dressing', false),
    step('splint', 'Splinted joint above & below', 'splinted including the joint above and below'),
    c.pmsAfter(),
    step('package', 'Padded & packaged', 'padded and secured for transport'),
  ],
  narrative: [painSentence],
  findings: ['{kind!} fracture suspected[ to {site}].'],
  stepsHint: 'Femur and pelvis fractures are Load and Go',
});

export const dislocation = protocol({
  id: 'tx-dislocation',
  title: 'Dislocation',
  path: MSK,
  keywords: ['dislocated', 'joint', 'shoulder', 'finger', 'knee'],
  lead: '{site|Dislocation} stabilized',
  loadAndGo: 'if',
  fields: [siteField('site', 'Joint')],
  steps: [
    step('notreduced', 'Not reduced', 'no attempt made to reduce the dislocation'),
    c.comfort(),
    c.pmsBefore(),
    step('immobilized', 'Immobilized as found', 'immobilized in the position found or of most comfort'),
    c.pmsAfter(),
    c.referral(),
  ],
  stepsHint: 'Load and Go if distal circulation is absent or decreased',
});

export const rice = protocol({
  id: 'tx-rice',
  title: 'Sprain, Strain or Contusion (RICE)',
  path: MSK,
  keywords: ['rice', 'sprain', 'strain', 'tendon', 'bruise', 'contusion', 'soft tissue', 'ice'],
  lead: '{site|Soft tissue injury} treated with RICE',
  fields: [siteField()],
  steps: [
    step('rest', 'Rest', 'rested and movement restricted'),
    step('ice', 'Ice', 'cold pack applied 10 to 15 minutes on, 10 to 15 off, over a layer'),
    step('compression', 'Compression', 'elastic compression bandage applied'),
    step('elevation', 'Elevation', 'elevated above heart level'),
    c.pmsBefore(false),
    c.pmsAfter(false),
    step('splint', 'Splinted as fracture', 'supported and splinted as for a fracture', false),
    c.referral(),
  ],
});

export const rsi = protocol({
  id: 'tx-rsi',
  title: 'Repetitive Strain Injury',
  path: MSK,
  keywords: ['rsi', 'tendonitis', 'tennis elbow', 'shin splints', 'it band', 'plantar fasciitis', 'overuse'],
  lead: 'Repetitive strain injury[ ({site})] treated',
  fields: [siteField('site', 'Area')],
  steps: [
    step('rest', 'Rest', 'advised to rest'),
    c.ice(),
    step('refer', 'Referred', 'referred to an injury specialist or medical aid'),
  ],
});

// ---------- By site (ch. 15) ----------

export const clavicle = protocol({
  id: 'tx-clavicle',
  title: 'Clavicle',
  path: SITE,
  keywords: ['collarbone', 'collar bone', 'shoulder', 'sling'],
  lead: 'Suspected clavicle fracture stabilized',
  steps: [
    step('posture', 'Shoulders back', 'encouraged to sit with shoulders back and chest out'),
    c.pmsBefore(),
    c.sling(),
    transportBandage('back'),
    c.pmsAfter(),
    c.comfort(),
  ],
});

export const scapula = protocol({
  id: 'tx-scapula',
  title: 'Scapula',
  path: SITE,
  keywords: ['shoulder blade', 'shoulder', 'sling'],
  lead: 'Suspected scapula fracture stabilized',
  steps: [c.pmsBefore(), c.sling(), transportBandage('forward'), c.pmsAfter(), c.comfort()],
});

export const shoulder = protocol({
  id: 'tx-shoulder',
  title: 'Shoulder Dislocation',
  path: SITE,
  keywords: ['shoulder', 'dislocated', 'humerus', 'glenohumeral'],
  lead: 'Suspected shoulder dislocation stabilized',
  steps: [
    c.pmsBefore(),
    step('support', 'Arm supported', 'arm supported in the position of comfort'),
    step('padding', 'Padding secured', 'blanket or padding bandaged in place to support the arm'),
    c.pmsAfter(),
  ],
});

export const humerus = protocol({
  id: 'tx-humerus',
  title: 'Upper Arm (Humerus)',
  path: SITE,
  keywords: ['humerus', 'upper arm', 'arm', 'sling'],
  lead: 'Suspected humerus fracture stabilized',
  fields: [
    {
      id: 'method',
      label: 'Elbow',
      type: 'select',
      options: [
        { value: 'bent', label: 'Bends', phrase: 'small arm sling with the elbow hanging free for traction by gravity' },
        { value: 'straight', label: 'Will not bend', phrase: 'arm immobilized straight alongside the body at the chest and hips' },
      ],
    },
  ],
  steps: [
    c.pmsBefore(),
    step('traction', 'Manual traction', 'manual traction applied at the elbow with counter-traction', false),
    step('pad', 'Padded elbow to chest', 'padded between elbow and chest'),
    step('bandages', 'Transportation bandages', 'stabilized with two transportation bandages'),
    c.pmsAfter(),
    step('sitting', 'Transported sitting', 'transported sitting up', false),
  ],
  narrative: ['Immobilized with {method}.'],
});

export const elbow = protocol({
  id: 'tx-elbow',
  title: 'Elbow',
  path: SITE,
  keywords: ['elbow', 'dislocated', 'fractured', 'arm'],
  lead: 'Suspected elbow injury stabilized',
  loadAndGo: 'if',
  steps: [
    step('radial', 'Radial pulse before', 'radial pulse checked before treatment'),
    c.comfort(),
    c.sling(),
    step('asfound', 'Bandaged as found', 'stabilized against the body as found with transportation bandages', false),
    step('bandages', 'Transportation bandages', 'transportation bandages applied over sling and arm'),
    step('padded', 'Hollows padded', 'hollows padded'),
    step('bentknee', 'Small bent-knee splint', 'stabilized with a small bent-knee splint', false),
    c.pmsAfter(),
    c.transport(),
  ],
  stepsHint: 'Load and Go if the distal pulse cannot be restored',
});

export const forearm = protocol({
  id: 'tx-forearm',
  title: 'Lower Arm, Wrist or Hand',
  path: SITE,
  keywords: ['forearm', 'wrist', 'hand', 'radius', 'ulna', 'colles', 'arm'],
  lead: 'Suspected {site|lower arm} fracture stabilized',
  loadAndGo: 'if',
  fields: [siteField('site', 'Site'), ...painScores],
  steps: [
    c.pmsBefore(),
    step('traction', 'Inline traction realign', 'deformity realigned with inline traction', false),
    step('splint', 'Padded splint', 'padded splint applied front and back, past fingertips and elbow'),
    step('fig8', 'Figure-of-eight at wrist', 'figure-of-eight bandage tied at the wrist, fingers exposed'),
    c.sling(),
    step('transportBandage', 'Transportation bandage', 'transportation bandage applied'),
    c.pmsAfter(),
  ],
  narrative: [painSentence],
});

export const finger = protocol({
  id: 'tx-finger',
  title: 'Finger',
  path: SITE,
  keywords: ['finger', 'digit', 'thumb', 'buddy tape'],
  lead: 'Suspected {site|finger} fracture stabilized',
  fields: [siteField('site', 'Finger')],
  steps: [
    c.pmsBefore(),
    step('realign', 'Realigned', 'deformity realigned with inline traction', false),
    step('splint', 'Splinted/buddy taped', 'splinted with a tongue depressor or taped to the next finger'),
    c.sling('Body sling', 'body sling applied for elevation'),
    c.pmsAfter(),
  ],
});

export const pelvis = protocol({
  id: 'tx-pelvis',
  title: 'Pelvis',
  path: SITE,
  keywords: ['pelvis', 'pelvic', 'binder', 'sam sling', 't-pod', 'hip'],
  lead: 'Suspected pelvic fracture stabilized',
  loadAndGo: 'always',
  fields: [
    {
      id: 'method',
      label: 'Compression',
      type: 'select',
      options: [
        { value: 'device', label: 'Commercial device', phrase: 'a commercial pelvic stabilization device (per manufacturer)' },
        { value: 'bandages', label: 'Broad bandages', phrase: 'two broad bandages below the iliac crests, tied on the uninjured side' },
      ],
    },
  ],
  steps: [
    c.pmsBefore(),
    step('legs', 'Legs padded & tied', 'padded between the legs and legs secured at knees and ankles'),
    step('board', 'Secured to board', 'secured to a backboard avoiding pressure on the pelvis, knees flexed on padding'),
    step('smr', 'SMR applied', 'spinal motion restriction applied', false),
    c.pmsAfter(),
    step('shock', 'Monitored for shock', 'monitored for progression of shock'),
    step('urine', 'Blood in urine noted', 'blood noted in urine and recorded', false),
  ],
  narrative: ['Pelvis compressed using {method}.'],
});

export const hip = protocol({
  id: 'tx-hip',
  title: 'Hip',
  path: SITE,
  keywords: ['hip', 'femoral neck', 'neck of femur', 'shortened', 'externally rotated'],
  lead: 'Suspected hip fracture stabilized',
  loadAndGo: 'if',
  fields: [...painScores],
  steps: [
    c.pmsBefore(),
    step('traction', 'Inline traction realign', 'limb realigned with inline traction'),
    step('splint', 'Splinted', 'stabilized with splints or to the other leg'),
    step('maintained', 'Traction maintained', 'traction maintained with splinting device'),
    c.pmsAfter(),
    c.transport(),
  ],
  narrative: [painSentence],
});

export const femur = protocol({
  id: 'tx-femur',
  title: 'Femur',
  path: SITE,
  keywords: ['femur', 'thigh', 'traction', 'sager', 'stirrup'],
  lead: 'Suspected femur fracture stabilized',
  loadAndGo: 'always',
  fields: [
    {
      id: 'method',
      label: 'Traction',
      type: 'select',
      options: [
        { value: 'stirrup', label: 'Board + stirrup', phrase: 'backboard sit harness and stirrup bandage' },
        { value: 'sager', label: 'Traction splint', phrase: 'a traction splint (e.g. Sager)' },
        { value: 'asfound', label: 'Splinted as found', phrase: 'none: splinted as found (could not realign)' },
      ],
    },
    ...painScores,
  ],
  steps: [
    c.pmsBefore(),
    step('traction', 'Manual traction & realign', 'manual traction with counter-traction applied and leg realigned'),
    step('secured', 'Secured to board', 'secured for transport with padding under the knees'),
    c.pmsAfter(),
    step('shock', 'Monitored for shock', 'monitored for signs of shock from bleeding into the thigh'),
  ],
  narrative: ['Traction maintained using {method}.', painSentence],
});

export const patella = protocol({
  id: 'tx-patella',
  title: 'Knee / Patella',
  path: SITE,
  keywords: ['knee', 'patella', 'kneecap', 'bent knee splint', 'dislocated knee'],
  lead: 'Suspected knee injury stabilized',
  fields: [
    {
      id: 'method',
      label: 'Splint',
      type: 'select',
      options: [
        { value: 'straight', label: 'Straight', phrase: 'in a straight line' },
        { value: 'bent', label: 'Bent-knee splint', phrase: 'as found with a bent-knee splint' },
        { value: 'msv', label: 'Modified Sun Valley', phrase: 'as found with a modified Sun Valley splint' },
      ],
    },
  ],
  steps: [
    c.pmsBefore(),
    step('stabilized', 'Leg held', 'leg stabilized manually'),
    step('padded', 'Padded groin & hollows', 'padded at the groin and hollows'),
    step('knee', 'Knee roll to comfort', 'knee support roll fitted to patient comfort'),
    step('noTraction', 'No traction', 'no traction applied to the knee'),
    c.pmsAfter(),
    step('notElevated', 'Not elevated', 'splint not elevated'),
  ],
  narrative: ['Splinted {method}.'],
});

export const lowerLeg = protocol({
  id: 'tx-lower-leg',
  title: 'Lower Leg (Tibia/Fibula)',
  path: SITE,
  keywords: ['tibia', 'fibula', 'shin', 'boot top', 'lower leg', 'sun valley', 'cardboard'],
  lead: 'Suspected lower leg fracture stabilized',
  fields: [
    {
      id: 'method',
      label: 'Splint',
      type: 'select',
      options: [
        { value: 'cardboard', label: 'Cardboard', phrase: 'a cardboard splint with figure-of-eight at the ankle' },
        { value: 'sv', label: 'Sun Valley', phrase: 'a Sun Valley splint' },
        { value: 'msv', label: 'Modified Sun Valley', phrase: 'a modified Sun Valley splint' },
        { value: 'vacuum', label: 'Vacuum', phrase: 'a vacuum splint' },
      ],
    },
    ...painScores,
  ],
  steps: [
    step('traction', 'Manual traction', 'manual traction applied to align the leg'),
    c.pmsBefore(),
    step('padded', 'Groin & knee padded', 'padded at the groin and under the knee'),
    step('bandages', 'Bandaged thigh to ankle', 'bandages tied above and below the fracture'),
    c.pmsAfter(),
    step('elevated', 'Elevated (CMS present)', 'splint elevated with distal CMS present'),
  ],
  narrative: ['Splinted with {method}.', painSentence],
});

export const footAnkle = protocol({
  id: 'tx-foot-ankle',
  title: 'Foot or Ankle',
  path: SITE,
  keywords: ['ankle', 'foot', 'boot', 'pillow splint'],
  lead: 'Suspected foot or ankle injury stabilized',
  fields: [
    {
      id: 'method',
      label: 'Splint',
      type: 'select',
      options: [
        { value: 'boot', label: 'Ski boot left on', phrase: 'the ski boot left on as a splint' },
        { value: 'pillow', label: 'Pillow/blanket', phrase: 'a pillow or blanket splint' },
        { value: 'cardboard', label: 'Cardboard', phrase: 'a cardboard splint' },
        { value: 'vacuum', label: 'Vacuum', phrase: 'a vacuum splint' },
      ],
    },
  ],
  steps: [
    c.pmsBefore(),
    c.comfort(),
    step('bootoff', 'Boot removed at base', 'ski boot removed in the first aid room by two patrollers to assess', false),
    c.pmsAfter(),
  ],
  narrative: ['Stabilized with {method}.'],
});

/** Picker order. */
export const ORDER = [fracture, dislocation, rice, rsi, clavicle, scapula, shoulder, humerus, elbow, forearm, finger, pelvis, hip, femur, patella, lowerLeg, footAnkle];
