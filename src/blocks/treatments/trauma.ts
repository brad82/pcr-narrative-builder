import { common as c, protocol, step } from '../protocol';

// CSP Patroller's Manual 2022: ch. 8 (chest), 9 (shock & bleeding), 10 (head), 12 (wounds), 13 (tourniquet).
// Clinical wording is a first draft: check against the manual and your area's protocols.

const BLEED = ['Shock & Bleeding'];
const WOUNDS = ['Wounds'];
const CHEST = ['Chest'];
const HEAD = ['Head'];

// ---------- Shock & bleeding (ch. 9, 12, 13) ----------

export const shock = protocol({
  id: 'tx-shock',
  title: 'Shock',
  path: BLEED,
  keywords: ['hypovolemic', 'hypoperfusion', 'cardiogenic', 'distributive', 'pale', 'clammy'],
  lead: 'Treated for shock',
  loadAndGo: 'always',
  steps: [
    step('bleeding', 'External bleeding stopped', 'external bleeding controlled'),
    c.o2High(),
    c.warm(),
    step('supine', 'Laid down', 'laid down'),
    step('gentle', 'Handled gently', 'handled gently'),
    c.npo(),
    step('monitor', 'Monitored closely', 'monitored closely with vital signs and history recorded'),
    c.reassure(),
    c.ventilate(),
    c.recovery(),
    c.ownMeds(),
    step('cause', 'Cause treated', 'underlying cause treated (traction, pelvic compression or other first aid)', false),
  ],
});

export const bleeding = protocol({
  id: 'tx-bleeding',
  title: 'External Bleeding',
  path: BLEED,
  keywords: ['hemorrhage', 'haemorrhage', 'red', 'direct pressure', 'laceration', 'arterial', 'venous'],
  lead: 'External bleeding[ from {site}] treated',
  loadAndGo: 'if',
  fields: [
    { id: 'site', label: 'Site', type: 'text', hint: 'e.g. right forearm' },
    {
      id: 'type',
      label: 'Bleeding',
      type: 'select',
      options: [
        { value: 'arterial', label: 'Arterial', phrase: 'arterial (bright red, spurting)' },
        { value: 'venous', label: 'Venous', phrase: 'venous (dark red, steady flow)' },
        { value: 'capillary', label: 'Capillary', phrase: 'capillary (oozing)' },
      ],
    },
  ],
  steps: [
    step('check', 'Checked for foreign objects', 'wound checked for foreign objects'),
    step('rest', 'Rest', 'patient laid down and injured part rested'),
    step('elevate', 'Elevate', 'injured part elevated'),
    step('direct', 'Direct pressure', 'firm direct pressure applied'),
    step('dressing', 'Dressing & bandage', 'sterile dressing and bandage applied'),
    step('knot', 'Knot over wound', 'knot tied over the wound to maintain pressure', false),
    c.pmsBefore(false),
    c.pmsAfter(false),
    step('maintain', 'Pressure held en route', 'direct pressure maintained during transport (not controlled after 10 minutes)', false),
    c.shock(false),
  ],
  findings: ['Bleeding {type}[ from {site}].'],
});

export const tourniquet = protocol({
  id: 'tx-tourniquet',
  title: 'Tourniquet',
  path: BLEED,
  keywords: ['tq', 'catastrophic bleeding', 'amputation', 'windlass', 'cat'],
  lead: 'Tourniquet applied[ to {site}]',
  loadAndGo: 'always',
  fields: [
    { id: 'site', label: 'Limb', type: 'text', hint: 'e.g. left thigh' },
    {
      id: 'device',
      label: 'Device',
      type: 'select',
      options: [
        { value: 'commercial', label: 'Commercial', phrase: 'a commercial tourniquet (per manufacturer)' },
        { value: 'improvised', label: 'Improvised', phrase: 'an improvised broad bandage and windlass' },
      ],
    },
  ],
  steps: [
    step('placed', 'Placed above wound', 'placed about 10 cm above the wound, not over a joint'),
    step('tightened', 'Tightened until bleeding stopped', 'tightened until bleeding stopped'),
    step('secured', 'Windlass secured', 'windlass secured'),
    step('timed', 'Time written on TQ & skin', 'time of application written on the tourniquet and the skin'),
    c.shock(),
  ],
  narrative: ['Tourniquet applied using {device}.'],
});

export const internalBleeding = protocol({
  id: 'tx-internal-bleeding',
  title: 'Internal Abdominal Bleeding',
  path: BLEED,
  keywords: ['abdomen', 'abdominal', 'spleen', 'liver', 'guarding', 'rigidity'],
  lead: 'Treated for suspected internal abdominal bleeding',
  loadAndGo: 'always',
  steps: [
    c.shock(),
    step('position', 'Supine, feet raised', 'transported supine with feet raised no more than 30 cm'),
    c.recovery(),
    c.npo(),
  ],
});

export const nosebleed = protocol({
  id: 'tx-nosebleed',
  title: 'Nosebleed',
  path: BLEED,
  keywords: ['epistaxis', 'nose', 'bleeding'],
  lead: 'Nosebleed treated',
  steps: [
    step('sit', 'Sitting, head forward', 'patient seated with head tilted slightly forward'),
    step('pinch', 'Nostrils pinched', 'patient pinched nostrils for 5 to 10 minutes'),
    step('loosen', 'Neck loosened', 'clothing around the neck loosened'),
    step('spit', 'Told to spit blood', 'advised to spit out blood rather than swallow it'),
    step('noblow', 'Told not to blow nose', 'advised not to sniff or blow the nose'),
    step('cold', 'Cold compress', 'cold compress applied over the nose', false),
    c.referral(false),
  ],
});

export const earBleeding = protocol({
  id: 'tx-ear-bleeding',
  title: 'Bleeding or Fluid from Ear',
  path: BLEED,
  keywords: ['ear', 'csf', 'skull fracture', 'otorrhea'],
  lead: 'Bleeding or fluid from the ear treated',
  steps: [
    step('cover', 'Ear covered', 'ear covered with a sterile dressing'),
    step('drain', 'Affected ear down', 'positioned with the affected ear down to drain', false),
    step('noblow', 'Told not to blow nose', 'advised not to blow the nose'),
    c.referral(),
  ],
  stepsHint: 'If head, neck or spine injury is suspected, treat for that instead',
});

export const mouthBleeding = protocol({
  id: 'tx-mouth-bleeding',
  title: 'Mouth or Tongue Bleeding',
  path: BLEED,
  keywords: ['mouth', 'tongue', 'lip', 'teeth'],
  lead: 'Bleeding from the mouth treated',
  steps: [
    step('spine', 'Head/neck/spine ruled out', 'checked for head, neck and spine injury; none found'),
    step('gauze', 'Gauze held on wound', 'patient held gauze against the wound'),
    step('position', 'Head forward', 'head positioned forward to stop blood entering the airway'),
    step('socket', 'Gauze to tooth socket', 'sterile gauze applied to the tooth socket', false),
    c.referral(),
  ],
});

export const neckLaceration = protocol({
  id: 'tx-neck-laceration',
  title: 'Neck Laceration',
  path: BLEED,
  keywords: ['neck', 'carotid', 'artery', 'jugular'],
  lead: 'Neck laceration treated[ ({artery})]',
  loadAndGo: 'if',
  fields: [
    {
      id: 'artery',
      label: 'Major artery',
      type: 'select',
      options: [
        { value: 'yes', label: 'Involved', phrase: 'major artery involved' },
        { value: 'no', label: 'Not involved', phrase: 'no major artery involved' },
      ],
    },
  ],
  steps: [
    step('pressure', 'Fingers above & below', 'pressure applied with fingers above and below the wound, toward the back of the neck', false),
    step('maintain', 'Pressure held en route', 'constant pressure maintained during transport', false),
    step('gauze', 'Sterile gauze', 'covered with sterile gauze and lightly bandaged', false),
    c.transport(),
  ],
  stepsHint: 'Artery: pressure toward the back of the neck, never sideways',
});

export const varicoseBleed = protocol({
  id: 'tx-varicose',
  title: 'Varicose Vein Bleeding',
  path: BLEED,
  keywords: ['varicose', 'ulcer', 'leg', 'vein'],
  lead: 'Varicose vein bleeding treated',
  steps: [
    step('lay', 'Laid down', 'patient laid down and constricting clothing removed from the leg'),
    step('raise', 'Leg raised', 'leg raised as high as possible'),
    step('pressure', 'Pressure dressing', 'sterile dressing and pressure bandage applied'),
    c.vitals(),
    c.transport(),
  ],
});

// ---------- Wounds (ch. 12) ----------

export const wound = protocol({
  id: 'tx-wound',
  title: 'Wound Care',
  path: WOUNDS,
  keywords: ['laceration', 'abrasion', 'cut', 'graze', 'road rash', 'dressing', 'bandage'],
  lead: 'Wound[ to {site}] treated',
  fields: [{ id: 'site', label: 'Site', type: 'text', hint: 'e.g. left knee' }],
  steps: [
    step('examine', 'Examined for debris', 'examined for foreign material'),
    step('flush', 'Flushed', 'loose material removed and wound flushed with clean water'),
    step('antibiotic', 'Antibiotic ointment', 'antibiotic ointment applied (no known allergy)', false),
    step('dressing', 'Non-adherent dressing', 'sterile non-adherent dressing applied'),
    step('pressure', 'Direct pressure', 'direct pressure applied to ongoing bleeding', false),
    c.pmsBefore(false),
    c.pmsAfter(false),
    step('elevate', 'Elevated', 'injury elevated', false),
    step('splint', 'Splinted', 'splinted to prevent movement', false),
    c.vitals(false),
    c.referral(false),
  ],
});

export const woundInfection = protocol({
  id: 'tx-wound-infection',
  title: 'Infected Wound',
  path: WOUNDS,
  keywords: ['infection', 'pus', 'red', 'swollen', 'abscess'],
  lead: 'Suspected wound infection treated',
  steps: [
    step('intact', 'Left intact', 'wound left intact'),
    c.dressing(),
    c.referral(),
  ],
});

export const impaledObject = protocol({
  id: 'tx-impaled',
  title: 'Impaled Object',
  path: WOUNDS,
  keywords: ['impalement', 'embedded', 'pole', 'branch', 'penetrating'],
  lead: 'Impaled object[ in {site}] stabilized',
  loadAndGo: 'if',
  fields: [{ id: 'site', label: 'Site', type: 'text', hint: 'e.g. right thigh, chest' }],
  steps: [
    step('notremoved', 'Not removed', 'object not moved or removed'),
    step('around', 'Pressure around object', 'bleeding controlled with pressure around (not on) the object'),
    step('bulky', 'Bulky dressings', 'object stabilized with bulky dressings'),
    c.comfort(),
    c.shock(false),
    c.vitals(),
    c.transport(),
  ],
  stepsHint: 'Chest: always Load and Go',
});

export const amputation = protocol({
  id: 'tx-amputation',
  title: 'Amputation',
  path: WOUNDS,
  keywords: ['severed', 'finger', 'digit', 'avulsion'],
  lead: 'Amputation[ of {site}] treated',
  loadAndGo: 'always',
  fields: [{ id: 'site', label: 'Part', type: 'text', hint: 'e.g. left index finger' }],
  steps: [
    step('pressure', 'Direct pressure & elevation', 'bleeding controlled with direct pressure and elevation'),
    step('tq', 'Tourniquet', 'tourniquet applied above the amputation', false),
    step('splint', 'Splinted', 'area splinted for possible fracture', false),
    c.shock(),
    c.vitals(),
    step('part', 'Part wrapped, bagged, cooled', 'severed part wrapped in sterile dressing, sealed in a plastic bag and placed in cold water'),
    step('withpatient', 'Part sent with patient', 'severed part transported with the patient'),
    step('timed', 'Time recorded', 'date and time of amputation recorded'),
  ],
});

export const evisceration = protocol({
  id: 'tx-evisceration',
  title: 'Evisceration',
  path: WOUNDS,
  keywords: ['abdominal', 'intestines', 'bowel', 'open abdomen'],
  lead: 'Evisceration treated',
  loadAndGo: 'always',
  steps: [
    step('notreplaced', 'Not replaced', 'organs not replaced'),
    step('moist', 'Warm moist cover', 'covered with warm, moist, sterile cloth held with broad bandages'),
    c.o2High(),
    step('position', 'Supine, knees up', 'transported supine with knees and upper torso slightly raised'),
    c.vitals(),
    c.npo(),
    c.shock(),
  ],
});

export const blister = protocol({
  id: 'tx-blister',
  title: 'Friction Blister',
  path: WOUNDS,
  keywords: ['blister', 'boot', 'heel', 'moleskin', 'foot'],
  lead: 'Blister[ on {site}] treated',
  fields: [
    { id: 'site', label: 'Site', type: 'text', hint: 'e.g. right heel' },
    {
      id: 'state',
      label: 'Blister',
      type: 'select',
      options: [
        { value: 'intact', label: 'Intact' },
        { value: 'open', label: 'Open' },
        { value: 'infected', label: 'Signs of infection', phrase: 'showing signs of infection' },
      ],
    },
  ],
  steps: [
    step('clean', 'Cleaned', 'cleaned with saline or antibacterial cleanser'),
    step('cover', 'Covered', 'protective cover applied'),
    step('2ndskin', '2nd Skin + moleskin', 'second skin and moleskin applied for continued activity', false),
    step('notlanced', 'Not lanced', 'blister not drained'),
    c.referral(false),
  ],
  findings: ['Blister[ on {site}] {state!}.'],
});

export const splinter = protocol({
  id: 'tx-splinter',
  title: 'Splinter Removal',
  path: WOUNDS,
  keywords: ['splinter', 'sliver', 'tweezers', 'thorn'],
  lead: 'Splinter[ in {site}] removed',
  fields: [{ id: 'site', label: 'Site', type: 'text' }],
  steps: [
    step('infection', 'No infection', 'checked for signs of infection; none found'),
    step('clean', 'Cleaned', 'area cleaned with saline or antibacterial cleanser'),
    step('removed', 'Removed with tweezers', 'splinter removed at the angle of entry'),
    step('recleaned', 'Cleaned again', 'wound cleaned again'),
    step('covered', 'Covered', 'wound dried and covered'),
  ],
  stepsHint: 'Infected, deep or near the eye: cover and refer instead',
});

export const chafing = protocol({
  id: 'tx-chafing',
  title: 'Chafing',
  path: WOUNDS,
  keywords: ['chafe', 'rub', 'friction'],
  lead: 'Chafing treated',
  steps: [
    step('lube', 'Lubricant', 'lubricant applied with a tongue depressor (skin intact)', false),
    step('wound', 'Treated as wound', 'broken skin cleaned and covered as an open wound', false),
    step('hypafix', 'Semi-permeable dressing', 'semi-permeable dressing applied', false),
  ],
});

export const dental = protocol({
  id: 'tx-dental',
  title: 'Dental Injury',
  path: WOUNDS,
  keywords: ['tooth', 'teeth', 'avulsed', 'knocked out', 'mouth'],
  lead: 'Dental injury treated',
  fields: [
    {
      id: 'medium',
      label: 'Tooth stored in',
      type: 'select',
      options: [
        { value: 'hbss', label: "Hanks' solution", phrase: "Hanks' balanced salt solution" },
        { value: 'ors', label: 'Oral rehydration', phrase: 'oral rehydration solution' },
        { value: 'film', label: 'Cling film', phrase: 'cling film' },
        { value: 'milk', label: 'Milk' },
        { value: 'saliva', label: 'Saliva (not in mouth)', phrase: 'saliva (outside the mouth)' },
        { value: 'saline', label: 'Saline' },
        { value: 'water', label: 'Tap water' },
      ],
    },
  ],
  steps: [
    step('spine', 'Head/neck checked', 'assessed for head, neck and spine injury'),
    step('crown', 'Held by crown', 'avulsed tooth held by the crown and not cleaned', false),
    step('nerve', 'Nerve covered', 'exposed nerve covered with gauze', false),
    step('dentist', 'Dentist ASAP', 'advised to see a dentist as soon as possible (ideally within 30 minutes)'),
  ],
  narrative: ['Avulsed tooth stored in {medium}.'],
});

export const bite = protocol({
  id: 'tx-bite',
  title: 'Animal or Human Bite',
  path: WOUNDS,
  keywords: ['dog', 'bite', 'animal'],
  lead: 'Bite[ to {site}] treated',
  fields: [{ id: 'site', label: 'Site', type: 'text' }],
  steps: [step('dressing', 'Dry sterile dressing', 'dry sterile dressing applied'), c.referral()],
});

// ---------- Chest (ch. 8) ----------

export const ribFracture = protocol({
  id: 'tx-ribs',
  title: 'Rib Fracture',
  path: CHEST,
  keywords: ['ribs', 'chest', 'broken rib'],
  lead: 'Treated for suspected rib fracture',
  loadAndGo: 'if',
  steps: [
    c.o2(),
    c.comfort(),
    step('injuredDown', 'Injured side down', 'transported reclined with the injured side down', false),
    step('breathing', 'Breathing monitored', 'breathing continuously monitored'),
    c.transport(),
  ],
  stepsHint: 'Load and Go if breathing is difficult',
});

export const flailChest = protocol({
  id: 'tx-flail-chest',
  title: 'Flail Chest',
  path: CHEST,
  keywords: ['paradoxical', 'ribs', 'chest'],
  lead: 'Treated for suspected flail chest',
  loadAndGo: 'always',
  steps: [
    c.o2(),
    c.ventilate(),
    c.comfort(),
    c.vitals(),
    step('nopad', 'No bulky padding', 'no bulky padding applied while the patient splints the chest'),
    step('pad', 'Taped-on pad', 'flail segment splinted inward with a taped-on pad (prolonged evacuation or muscles fatigued)', false),
  ],
});

export const pneumothorax = protocol({
  id: 'tx-pneumothorax',
  title: 'Pneumothorax',
  path: CHEST,
  keywords: ['collapsed lung', 'tension', 'spontaneous', 'chest'],
  lead: 'Treated for suspected {type|pneumothorax}',
  loadAndGo: 'if',
  fields: [
    {
      id: 'type',
      label: 'Type',
      type: 'select',
      options: [
        { value: 'tension', label: 'Tension', phrase: 'tension pneumothorax' },
        { value: 'spontaneous', label: 'Spontaneous', phrase: 'spontaneous pneumothorax' },
      ],
    },
  ],
  steps: [c.o2(), c.vitals(), c.transport()],
  stepsHint: 'Tension pneumothorax is always Load and Go',
});

export const openChest = protocol({
  id: 'tx-open-chest',
  title: 'Open Chest Wound',
  path: CHEST,
  keywords: ['sucking chest wound', 'penetrating', 'chest'],
  lead: 'Open chest wound treated',
  loadAndGo: 'always',
  steps: [
    step('open', 'Left open', 'wound left open (no occlusive dressing)'),
    step('pressure', 'Non-occlusive pressure', 'bleeding controlled with hand or non-occlusive dressing', false),
    step('changed', 'Saturated dressing changed', 'saturated dressing changed to prevent sealing', false),
    c.comfort(),
    c.o2(),
    c.vitals(),
  ],
});

// ---------- Head (ch. 10) ----------

export const scalpWound = protocol({
  id: 'tx-scalp',
  title: 'Face or Scalp Wound',
  path: HEAD,
  keywords: ['scalp', 'face', 'forehead', 'laceration', 'contusion', 'head wound'],
  lead: 'Face or scalp wound treated',
  steps: [
    step('skull', 'Skull/spine checked', 'checked for skull fracture and head or spine injury'),
    step('pressure', 'Hand pressure', 'direct hand pressure held until clotting'),
    step('dressing', 'Dressing & bandage', 'sterile dressing applied and bandaged in place'),
    step('light', 'Light pressure only', 'only light pressure used over a possible fracture', false),
    step('ice', 'Ice for swelling', 'cold pack applied to swelling', false),
    step('tape', 'Taped (no jaw bandage)', 'dressing taped, not bandaged around the jaw', false),
    c.vitals(),
    c.referral(),
  ],
});

export const jawFracture = protocol({
  id: 'tx-jaw',
  title: 'Jaw Fracture',
  path: HEAD,
  keywords: ['jaw', 'mandible', 'face', 'bite'],
  lead: 'Treated for suspected jaw fracture',
  loadAndGo: 'if',
  steps: [
    c.airway(),
    step('o2', 'O₂ if SpO₂ <94%', 'oxygen given for SpO2 below 94%', false),
    step('collar', 'C-collar', 'cervical collar applied'),
    step('padding', 'Head padded instead', 'jaw and head stabilized with padding (collar not tolerated)', false),
    step('bleeding', 'Bleeding controlled', 'external bleeding controlled; dressing taped', false),
    c.referral(),
  ],
});

export const skullFracture = protocol({
  id: 'tx-skull',
  title: 'Skull Fracture',
  path: HEAD,
  keywords: ['skull', 'basal', 'battle sign', 'raccoon eyes', 'csf'],
  lead: 'Treated for suspected skull fracture',
  loadAndGo: 'if',
  steps: [
    c.airway(),
    c.o2(),
    step('smr', 'Spinal motion restriction', 'treated as a c-spine injury'),
    step('dressing', 'Dressing, no pressure on depression', 'dressing applied without pressure over the fracture'),
    step('drain', 'Ear/nose fluid not plugged', 'fluid from ears or nose allowed to drain under a loose dressing; told not to blow nose', false),
    step('neuro', 'Vitals & pupils q5min', 'vital signs and pupils checked every 5 minutes'),
  ],
  stepsHint: 'Load and Go if signs of internal head injury',
});

export const concussion = protocol({
  id: 'tx-concussion',
  title: 'Concussion / Internal Head Injury',
  path: HEAD,
  keywords: ['concussion', 'head injury', 'tbi', 'intracranial', 'cerebral contusion', 'loc'],
  lead: 'Treated for suspected {type|concussion}',
  loadAndGo: 'if',
  fields: [
    {
      id: 'type',
      label: 'Suspected',
      type: 'select',
      options: [
        { value: 'concussion', label: 'Concussion' },
        { value: 'contusion', label: 'Cerebral contusion' },
        { value: 'bleed', label: 'Intracranial bleeding' },
      ],
    },
  ],
  steps: [
    c.airway(),
    c.o2(),
    step('smr', 'Spinal motion restriction', 'treated as a c-spine injury'),
    step('temp', 'Normal temp maintained', 'normal body temperature maintained'),
    step('nofluids', 'No fluids', 'no fluids given'),
    step('neuro', 'Vitals & pupils q5min', 'vital signs and pupils checked every 5 minutes'),
    step('stop', 'Advised to stop activity', 'advised to stop activity and seek medical aid'),
    step('supervision', '24 h supervision advised', 'advised medical supervision for 24 hours', false),
  ],
  stepsHint: 'Load and Go if worsening, or signs of bleeding or rising pressure',
});

/** Picker order. */
export const ORDER = [shock, bleeding, tourniquet, internalBleeding, nosebleed, earBleeding, mouthBleeding, neckLaceration, varicoseBleed, wound, woundInfection, impaledObject, amputation, evisceration, blister, splinter, chafing, dental, bite, ribFracture, flailChest, pneumothorax, openChest, scalpWound, jawFracture, skullFracture, concussion];
