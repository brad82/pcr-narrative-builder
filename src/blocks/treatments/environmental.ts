import { siteField as makeSiteField } from '../options';
import { common as c, protocol, step } from '../protocol';

// CSP Patroller's Manual 2022: ch. 17 (environmental injuries).
// Clinical wording is a first draft: check against the manual and your area's protocols.

const COLD = ['Environmental', 'Cold'];
const HEAT = ['Environmental', 'Heat & Altitude'];
const BURNS = ['Environmental', 'Burns & Electrical'];

const siteField = makeSiteField('site', 'Area', { multiple: true });

// ---------- Cold ----------

export const hypothermiaMild = protocol({
  id: 'tx-hypothermia',
  title: 'Hypothermia: Mild to Moderate',
  path: COLD,
  keywords: ['hypothermia', 'cold', 'shivering', 'rewarm', 'exposure'],
  lead: 'Treated for {stage|mild to moderate} hypothermia',
  fields: [
    {
      id: 'stage',
      label: 'Stage',
      type: 'select',
      options: [
        { value: 'mild', label: 'Mild' },
        { value: 'moderate', label: 'Moderate' },
      ],
    },
  ],
  steps: [
    step('abc', 'ABCs ensured', 'ABCs ensured'),
    step('shelter', 'Out of wind/water', 'removed from wind or water to shelter'),
    step('dry', 'Wet clothing replaced', 'wet clothing replaced with dry'),
    step('insulate', 'Insulated, head covered', 'insulated from the ground with head and neck covered'),
    step('heat', 'Heat packs (not on skin)', 'heat packs applied to head, neck, chest and groin without skin contact'),
    step('drinks', 'Warm sweet drinks/food', 'given warm sweet drinks and sugary food (no alcohol)'),
    step('gentle', 'Handled gently', 'handled gently'),
    step('awake', 'Kept awake', 'kept awake'),
    step('refer', 'Medical aid advised', 'advised to seek medical aid', false),
  ],
});

export const hypothermiaSevere = protocol({
  id: 'tx-hypothermia-severe',
  title: 'Hypothermia: Severe or Critical',
  path: COLD,
  keywords: ['hypothermia', 'cold', 'unresponsive', 'afterdrop', 'stabilize temperature'],
  lead: 'Treated for {stage|severe} hypothermia',
  loadAndGo: 'always',
  fields: [
    {
      id: 'stage',
      label: 'Stage',
      type: 'select',
      options: [
        { value: 'severe', label: 'Severe' },
        { value: 'critical', label: 'Critical' },
      ],
    },
  ],
  steps: [
    step('watch', 'Continuous watch', 'kept under continuous watch'),
    step('gentle', 'Handled very gently', 'handled very gently to avoid after-drop'),
    c.airway(),
    step('stabilize', 'Temp stabilized, not rewarmed', 'temperature stabilized only; not actively rewarmed'),
    step('vehicle', 'Vehicle 18–22 °C', 'transport vehicle kept at 18 to 22 °C', false),
    step('cprRule', 'CPR only after 2 min', 'CPR withheld unless no breathing or pulse for two full minutes', false),
    c.vitals(),
  ],
});

export const nonFreezing = protocol({
  id: 'tx-nfci',
  title: 'Non-Freezing Cold Injury',
  path: COLD,
  keywords: ['localized hypothermia', 'cold hands', 'cold feet', 'chilblain', 'nfci'],
  lead: 'Non-freezing cold injury[ to {site}] treated',
  fields: [siteField],
  steps: [
    step('removed', 'Removed from exposure', 'removed from exposure'),
    step('wet', 'Wet clothing removed', 'wet clothing removed'),
    step('rewarm', 'Rewarmed', 'part rewarmed against a warm body part or in warm water'),
  ],
});

export const trenchFoot = protocol({
  id: 'tx-trench-foot',
  title: 'Trench Foot',
  path: COLD,
  keywords: ['immersion foot', 'wet feet', 'feet'],
  lead: 'Treated for trench foot',
  steps: [
    step('clean', 'Cleaned & dried', 'feet cleaned and dried'),
    step('socks', 'Clean dry socks', 'clean, dry socks put on'),
    step('warm', 'Warm soak 38–43 °C', 'warm packs or warm water soak (38 to 43 °C) for about 5 minutes'),
    step('nosocks', 'No socks at rest', 'advised not to wear socks while resting'),
    c.referral(),
  ],
});

export const frostbite = protocol({
  id: 'tx-frostbite',
  title: 'Frostbite: Superficial',
  path: COLD,
  keywords: ['frostbite', 'frostnip', 'frozen', 'white skin', 'cheeks', 'nose', 'ears'],
  lead: 'Superficial frostbite[ to {site}] treated',
  fields: [siteField],
  steps: [
    step('warm', 'Warmed', 'area warmed'),
    step('norub', 'Not rubbed', 'area not rubbed'),
    step('rest', 'Rested & elevated', 'rested and area elevated', false),
    c.dressing(),
    c.transport(false),
  ],
});

export const deepFrostbite = protocol({
  id: 'tx-deep-frostbite',
  title: 'Frostbite: Deep',
  path: COLD,
  keywords: ['frostbite', 'frozen', 'hard', 'deep'],
  lead: 'Deep frostbite[ to {site}] treated',
  fields: [siteField],
  steps: [
    step('transport', 'To medical aid', 'transported to medical aid for rewarming'),
    step('leftFrozen', 'Left frozen', 'left frozen as refreezing could not be prevented', false),
    step('rewarm', 'Rapid rewarm 37–42 °C', 'rapidly rewarmed in water at 37 to 42 °C until pink throughout', false),
    c.dressing(),
    step('immobilized', 'Immobilized', 'immobilized'),
    step('nowalk', 'No walking on thawed feet', 'not allowed to walk on thawed feet', false),
  ],
});

// ---------- Heat & altitude ----------

export const heatCramps = protocol({
  id: 'tx-heat-cramps',
  title: 'Heat Cramps',
  path: HEAT,
  keywords: ['cramp', 'heat', 'dehydration', 'electrolytes'],
  lead: 'Treated for heat cramps',
  steps: [
    step('stop', 'Stopped activity, shade', 'strenuous activity stopped and moved into shade'),
    step('stretch', 'Stretch & massage', 'gentle stretching and massage of the affected muscles'),
    step('fluids', 'Oral fluids', 'oral fluids encouraged (salted or electrolyte drink)'),
    step('towels', 'Moist towels', 'moist towels applied to cramping muscles'),
    c.transport(false),
  ],
});

export const heatSyncope = protocol({
  id: 'tx-heat-syncope',
  title: 'Heat Syncope',
  path: HEAT,
  keywords: ['faint', 'heat', 'dizzy'],
  lead: 'Treated for heat syncope',
  steps: [
    step('lay', 'Laid down', 'laid down'),
    step('loosen', 'Clothing loosened', 'tight clothing loosened'),
    step('cool', 'Cooler environment', 'moved to a cooler environment'),
    step('legs', 'Legs raised ≤30 cm', 'kept lying with legs raised no more than 30 cm'),
  ],
});

export const heatExhaustion = protocol({
  id: 'tx-heat-exhaustion',
  title: 'Heat Exhaustion',
  path: HEAT,
  keywords: ['heat', 'sweating', 'dehydration', 'heat prostration'],
  lead: 'Treated for heat exhaustion',
  steps: [
    step('rest', 'Rest somewhere cool', 'activity stopped and rested in a cooler environment'),
    step('clothing', 'Excess clothing off', 'excess clothing removed'),
    step('fluids', 'Water/sports drink', 'given water or a sports drink'),
    c.o2(false),
    step('monitor', 'Breathing & temp monitored', 'reassured with breathing and temperature monitored'),
    c.transport(false),
  ],
});

export const heatStroke = protocol({
  id: 'tx-heat-stroke',
  title: 'Heat Stroke',
  path: HEAT,
  keywords: ['heat', 'hyperthermia', 'hot dry skin', 'cooling'],
  lead: 'Treated for heat stroke',
  loadAndGo: 'always',
  fields: [{ id: 'temp', label: 'Temperature', type: 'number', unit: ' °C' }],
  steps: [
    step('stop', 'Activity stopped, cool place', 'activity stopped and moved to a cooler environment'),
    step('clothing', 'Clothing removed', 'as much clothing as possible removed'),
    step('immerse', 'Cold water immersion', 'cooled rapidly with cold shower or immersion', false),
    step('packs', 'Wet + cold packs', 'wetted with cool water and cold packs placed at armpits, neck, groin and behind knees'),
    c.o2High(),
    step('fluids', 'Water if conscious', 'given water to drink while conscious', false),
    step('monitor', 'Cooled to 38 °C', 'breathing and temperature monitored, cooling toward 38 °C'),
  ],
  findings: ['Temperature {temp}.'],
});

export const altitude = protocol({
  id: 'tx-altitude',
  title: 'Altitude Illness',
  path: HEAT,
  keywords: ['ams', 'hape', 'hace', 'mountain sickness', 'altitude', 'descent'],
  lead: 'Treated for {type|altitude illness}',
  loadAndGo: 'if',
  fields: [
    {
      id: 'type',
      label: 'Type',
      type: 'select',
      options: [
        { value: 'ams', label: 'AMS', phrase: 'acute mountain sickness' },
        { value: 'hape', label: 'HAPE', phrase: 'high altitude pulmonary edema' },
        { value: 'hace', label: 'HACE', phrase: 'high altitude cerebral edema' },
      ],
    },
  ],
  steps: [
    step('descend', 'Descended', 'taken to a lower altitude'),
    c.o2(),
    step('rest', 'Kept at rest', 'kept at rest'),
    step('temp', 'Not too hot/cold', 'kept from getting cold or overheated'),
    step('hydrate', 'Hydration maintained', 'hydration maintained (not forced)', false),
  ],
  stepsHint: 'HACE is Load and Go',
});

// ---------- Burns & electrical ----------

export const burns = protocol({
  id: 'tx-burns',
  title: 'Burns',
  path: BURNS,
  keywords: ['burn', 'scald', 'thermal', 'fire', 'first degree', 'second degree', 'third degree'],
  lead: '{degree} burn[ to {site}] treated',
  loadAndGo: 'if',
  fields: [
    siteField,
    {
      id: 'degree',
      label: 'Depth',
      type: 'select',
      options: [
        { value: '1', label: '1st degree', phrase: 'First-degree' },
        { value: '2', label: '2nd degree', phrase: 'Second-degree' },
        { value: '3', label: '3rd degree', phrase: 'Third-degree' },
      ],
    },
    { id: 'tbsa', label: 'Body area', type: 'number', unit: '%' },
  ],
  steps: [
    step('cause', 'Cause removed', 'cause removed'),
    step('cool', 'Cooled 10 min', 'cooled with clean running water for 10 minutes'),
    step('jewelry', 'Clothing/jewelry off', 'nearby clothing and jewelry removed (not charred material)'),
    step('dressing', 'Non-stick dressing', 'non-stick sterile dressing applied'),
    step('noBlister', 'Blisters intact, no ointment', 'blisters left intact; no ointment or ice'),
    c.shock(false),
    step('hypothermia', 'Watched for hypothermia', 'monitored for hypothermia after cooling', false),
    c.transport(),
  ],
  stepsHint: 'Advanced care needed: face, hands, feet, genitals, any 3rd degree, 2nd >10%, explosion, child or elderly',
  findings: ['Burn covering about {tbsa} of body surface.'],
});

export const chemicalBurn = protocol({
  id: 'tx-chemical-burn',
  title: 'Chemical Burn',
  path: BURNS,
  keywords: ['acid', 'alkali', 'corrosive', 'chemical'],
  lead: 'Chemical burn[ to {site}] treated',
  fields: [siteField, { id: 'agent', label: 'Chemical', type: 'text' }],
  steps: [
    step('scene', 'Scene secured', 'scene secured and cause identified'),
    step('brush', 'Powder brushed off', 'dry chemical brushed off before flushing', false),
    step('flush', 'Flushed ≥20 min', 'flushed with large amounts of water for at least 20 minutes'),
    step('clothing', 'Soaked clothing removed', 'contaminated clothing removed'),
    step('eyes', 'Eyes flushed', 'eyes flushed for at least 20 minutes, both lids', false),
    step('burnCare', 'General burn care', 'general burn care given'),
    c.transport(),
  ],
  findings: ['Exposure to {agent}.'],
});

export const inhalationInjury = protocol({
  id: 'tx-inhalation',
  title: 'Airway Burn / Smoke Inhalation',
  path: BURNS,
  keywords: ['smoke', 'steam', 'airway burn', 'inhalation', 'fire'],
  lead: 'Treated for suspected inhalation injury',
  loadAndGo: 'always',
  steps: [step('extricated', 'Removed from source', 'removed from the source'), c.o2High(), c.ventilate(), c.vitals()],
});

export const electrical = protocol({
  id: 'tx-electrical',
  title: 'Electrical Shock',
  path: BURNS,
  keywords: ['electrocution', 'electric', 'power line'],
  lead: 'Treated for electrical shock',
  steps: [
    c.o2(),
    c.recovery(),
    c.vitals(),
    step('cpr', 'AR/CPR', 'AR/CPR given', false),
    step('burns', 'Burns treated', 'entry and exit burns treated', false),
    c.transport(),
  ],
});

export const lightning = protocol({
  id: 'tx-lightning',
  title: 'Lightning Strike',
  path: BURNS,
  keywords: ['lightning', 'thunderstorm', 'electrical'],
  lead: 'Treated for lightning strike',
  loadAndGo: 'always',
  steps: [
    step('watch', 'Watched for strikes', 'scene watched for further strikes'),
    step('bls', 'BLS ready', 'prepared for basic life support'),
    step('spine', 'Spine/trauma considered', 'spinal injury and other trauma considered'),
    c.o2(),
    step('vitals', 'Vitals recorded often', 'vital signs monitored and recorded frequently'),
  ],
});

export const sunburn = protocol({
  id: 'tx-sunburn',
  title: 'Sunburn',
  path: BURNS,
  keywords: ['sun', 'uv', 'ultraviolet', 'windburn'],
  lead: 'Sunburn treated',
  steps: [
    step('damp', 'Damp dressing', 'cooled and protected with a damp dressing'),
    step('fluids', 'Oral fluids', 'encouraged to drink fluids'),
    step('lidocaine', 'Lidocaine spray offered', 'over-the-counter lidocaine spray offered', false),
    c.transport(false),
  ],
  stepsHint: 'To medical aid if large area, blisters or fever',
});

/** Picker order. */
export const ORDER = [hypothermiaMild, hypothermiaSevere, nonFreezing, trenchFoot, frostbite, deepFrostbite, heatCramps, heatSyncope, heatExhaustion, heatStroke, altitude, burns, chemicalBurn, inhalationInjury, electrical, lightning, sunburn];
