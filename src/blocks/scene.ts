import type { BlockDef } from '../engine/types';
import { AVPU, INTACT_IMPAIRED, ORIENTATION, siteField, timeField } from './options';

// Clinical wording is a first draft: edit freely.

export const approach: BlockDef = {
  id: 'approach',
  title: 'Approach',
  phase: 'scene',
  path: ['Scene'],
  keywords: ['arrival', 'scene safety', 'mechanism', 'moi', 'chief complaint'],
  fields: [
    timeField('time', 'Time on scene'),
    { id: 'location', label: 'Location', type: 'text', hint: 'run name / landmark' },
    {
      id: 'safety',
      label: 'Scene secured',
      type: 'toggle',
      phrase: 'scene secured with crossed skis uphill',
      default: true,
    },
    {
      id: 'position',
      label: 'Patient found',
      type: 'select',
      options: [
        { value: 'supine', label: 'Supine' },
        { value: 'prone', label: 'Prone' },
        { value: 'left', label: 'Left lateral', phrase: 'lying on their left side' },
        { value: 'right', label: 'Right lateral', phrase: 'lying on their right side' },
        { value: 'sitting', label: 'Sitting' },
        { value: 'standing', label: 'Standing' },
      ],
    },
    {
      id: 'surface',
      label: 'Surface',
      type: 'select',
      options: [
        { value: 'groomed', label: 'Groomed', phrase: 'a groomed run' },
        { value: 'ungroomed', label: 'Ungroomed', phrase: 'an ungroomed run' },
        { value: 'moguls', label: 'Moguls', phrase: 'a mogul run' },
        { value: 'park', label: 'Terrain park', phrase: 'the terrain park' },
        { value: 'trees', label: 'Trees', phrase: 'treed terrain' },
        { value: 'lift', label: 'Lift area', phrase: 'the lift area' },
      ],
    },
    {
      id: 'activity',
      label: 'Activity',
      type: 'select',
      options: [
        { value: 'ski', label: 'Skiing', phrase: 'skiing' },
        { value: 'board', label: 'Snowboarding', phrase: 'snowboarding' },
        { value: 'other', label: 'Other', phrase: 'on the hill' },
      ],
    },
    {
      id: 'mechanism',
      label: 'Mechanism',
      type: 'select',
      options: [
        { value: 'fall', label: 'Fall', phrase: 'a fall' },
        { value: 'twist', label: 'Twisting fall', phrase: 'a twisting fall' },
        { value: 'skier', label: 'Collision: person', phrase: 'a collision with another person' },
        { value: 'object', label: 'Collision: object', phrase: 'a collision with a fixed object' },
        { value: 'jump', label: 'Jump landing', phrase: 'a jump landing' },
        { value: 'lift', label: 'Lift-related', phrase: 'a lift-related incident' },
      ],
    },
    { id: 'mechanismDetail', label: 'Mechanism detail', type: 'text', multiline: true },
    {
      id: 'helmet',
      label: 'Helmet',
      type: 'select',
      options: [
        { value: 'yes', label: 'Wearing', phrase: 'was wearing a helmet' },
        { value: 'no', label: 'Not wearing', phrase: 'was not wearing a helmet' },
      ],
    },
    { id: 'complaint', label: 'Chief complaint', type: 'text' },
  ],
  narrative: [
    'Patroller arrived on scene[ at {time}][ at {location}].',
    '{safety}.',
    'Patient found {position}[ on {surface}].',
    'Patient was {activity}[ and reports {mechanism}].',
    '{mechanismDetail}',
    'Patient {helmet}.',
  ],
  findings: ['Chief complaint of {complaint}.'],
};

export const primary: BlockDef = {
  id: 'primary',
  title: 'Primary Assessment',
  phase: 'any',
  path: ['Assessments', 'Primary & Secondary'],
  keywords: ['abc', 'abcde', 'avpu', 'airway', 'breathing', 'circulation', 'loc'],
  fields: [
    { id: 'avpu', label: 'Level of consciousness', type: 'select', options: AVPU, default: 'A' },
    ORIENTATION,
    {
      id: 'airway',
      label: 'Airway',
      type: 'select',
      options: [
        { value: 'patent', label: 'Patent' },
        { value: 'compromised', label: 'Compromised' },
      ],
      default: 'patent',
    },
    {
      id: 'breathing',
      label: 'Breathing',
      type: 'select',
      options: [
        { value: 'normal', label: 'Normal', phrase: 'normal rate and effort' },
        { value: 'laboured', label: 'Laboured' },
        { value: 'shallow', label: 'Shallow' },
        { value: 'rapid', label: 'Rapid' },
      ],
      default: 'normal',
    },
    {
      id: 'pulse',
      label: 'Radial pulse',
      type: 'select',
      options: [
        { value: 'strong', label: 'Strong & regular', phrase: 'strong and regular' },
        { value: 'weak', label: 'Weak' },
        { value: 'rapid', label: 'Rapid' },
        { value: 'absent', label: 'Absent' },
      ],
      default: 'strong',
    },
    {
      id: 'bleeding',
      label: 'Major bleeding',
      type: 'select',
      options: [
        { value: 'none', label: 'None', phrase: 'no major bleeding' },
        { value: 'controlled', label: 'Controlled', phrase: 'major bleeding controlled with direct pressure' },
      ],
      default: 'none',
    },
    {
      id: 'skin',
      label: 'Skin',
      type: 'multiselect',
      options: [
        { value: 'normal', label: 'Normal', phrase: 'normal colour' },
        { value: 'warm', label: 'Warm' },
        { value: 'dry', label: 'Dry' },
        { value: 'pale', label: 'Pale' },
        { value: 'cool', label: 'Cool' },
        { value: 'clammy', label: 'Clammy' },
        { value: 'cyanotic', label: 'Cyanotic' },
        { value: 'flushed', label: 'Flushed' },
      ],
    },
    {
      id: 'lifeThreats',
      label: 'Life threats',
      type: 'select',
      options: [
        { value: 'none', label: 'None found', phrase: 'no immediate life threats identified' },
        { value: 'found', label: 'Identified', phrase: 'immediate life threats identified and managed' },
      ],
      default: 'none',
    },
  ],
  narrative: ['Primary assessment performed[, {lifeThreats}].'],
  findings: [
    'Patient {avpu}[, {orientation}].',
    'Airway {airway}.',
    'Breathing {breathing}.',
    'Radial pulse {pulse}.',
    '{bleeding}.',
    'Skin {skin}.',
  ],
};

export const smr: BlockDef = {
  id: 'smr',
  title: 'Spinal Motion Restriction Assessment',
  phase: 'any',
  path: ['Assessments', 'Neurological'],
  keywords: ['spine', 'spinal', 'c-spine', 'neck', 'collar', 'smr', 'immobilization'],
  fields: [
    {
      id: 'flags',
      label: 'Positive criteria',
      type: 'multiselect',
      hint: 'Leave empty if none',
      options: [
        { value: 'tender', label: 'Midline spinal tenderness', phrase: 'midline spinal tenderness' },
        { value: 'loc', label: 'Altered LOC', phrase: 'altered level of consciousness' },
        { value: 'intox', label: 'Intoxication', phrase: 'suspected intoxication' },
        { value: 'distract', label: 'Distracting injury', phrase: 'a distracting injury' },
        { value: 'neuro', label: 'Focal neuro deficit', phrase: 'a focal neurological deficit' },
        { value: 'mech', label: 'Dangerous mechanism', phrase: 'a dangerous mechanism' },
        { value: 'age', label: 'Age 65+', phrase: 'age 65 or over' },
      ],
    },
    {
      id: 'decision',
      label: 'Decision',
      type: 'select',
      options: [
        { value: 'cleared', label: 'SMR not indicated', phrase: 'Spinal motion restriction not indicated' },
        { value: 'manual', label: 'Manual stabilization', phrase: 'Manual spinal stabilization applied and maintained' },
        { value: 'full', label: 'Full SMR', phrase: 'Full spinal motion restriction applied' },
      ],
    },
    { id: 'device', label: 'Device', type: 'text', hint: 'e.g. vacuum mattress, c-collar' },
  ],
  narrative: ['Spinal assessment performed.', '{decision}[ using {device}].'],
  findings: ['Positive spinal criteria: {flags|none identified}.'],
};

export const rapidTrauma: BlockDef = {
  id: 'rapidTrauma',
  title: 'Rapid Trauma Assessment',
  phase: 'scene',
  path: ['Assessments', 'Primary & Secondary'],
  keywords: ['head to toe', 'rapid', 'trauma', 'dcap'],
  fields: [
    {
      id: 'clear',
      label: 'Unremarkable',
      type: 'multiselect',
      options: [
        { value: 'head', label: 'Head' },
        { value: 'neck', label: 'Neck' },
        { value: 'chest', label: 'Chest' },
        { value: 'abdo', label: 'Abdomen' },
        { value: 'pelvis', label: 'Pelvis' },
        { value: 'back', label: 'Back' },
        { value: 'ue', label: 'Upper limbs', phrase: 'upper extremities' },
        { value: 'le', label: 'Lower limbs', phrase: 'lower extremities' },
      ],
    },
    { id: 'found', label: 'Abnormal findings', type: 'text', multiline: true },
  ],
  narrative: ['Rapid trauma assessment performed.'],
  findings: ['Rapid trauma assessment unremarkable for {clear}.', '{found}'],
};

export const focused: BlockDef = {
  id: 'focused',
  title: 'Focused Injury Exam',
  phase: 'any',
  path: ['Assessments', 'Musculoskeletal'],
  keywords: ['limb', 'injury', 'deformity', 'swelling', 'fracture', 'sprain', 'pain score'],
  fields: [
    siteField(),
    {
      id: 'signs',
      label: 'Signs',
      type: 'multiselect',
      options: [
        { value: 'pain', label: 'Pain' },
        { value: 'tender', label: 'Tenderness' },
        { value: 'swelling', label: 'Swelling' },
        { value: 'deformity', label: 'Deformity' },
        { value: 'bruising', label: 'Bruising' },
        { value: 'wound', label: 'Open wound', phrase: 'an open wound' },
        { value: 'crepitus', label: 'Crepitus' },
        { value: 'guarding', label: 'Guarding' },
        { value: 'rom', label: 'Reduced ROM', phrase: 'reduced range of motion' },
      ],
    },
    {
      id: 'weight',
      label: 'Weight bearing',
      type: 'select',
      options: [
        { value: 'yes', label: 'Able', phrase: 'able to bear weight' },
        { value: 'no', label: 'Unable', phrase: 'unable to bear weight' },
        { value: 'na', label: 'N/A', phrase: '' },
      ],
    },
    { id: 'pain', label: 'Pain score', type: 'number', unit: '/10', scale: { min: 0, max: 10 } },
    { id: 'csm', label: 'Distal CMS', type: 'select', options: INTACT_IMPAIRED },
  ],
  narrative: ['Focused assessment of {site!} performed.'],
  findings: [
    '{site!}[ with {signs}].',
    'Patient {weight}.',
    'Pain {pain}.',
    'Distal CMS {csm}[ to {site}].',
  ],
};

export const stabilization: BlockDef = {
  id: 'stabilization',
  title: 'Injury Stabilization',
  phase: 'any',
  path: ['Standard Treatments', 'Musculoskeletal'],
  keywords: ['splint', 'manual', 'fracture', 'sprain', 'dislocation', 'sling', 'pelvic binder'],
  fields: [
    siteField(),
    {
      id: 'method',
      label: 'Method',
      type: 'select',
      options: [
        { value: 'manual', label: 'Manual', phrase: 'manual stabilization' },
        { value: 'vacuum', label: 'Vacuum splint', phrase: 'a vacuum splint' },
        { value: 'sam', label: 'SAM splint', phrase: 'a SAM splint' },
        { value: 'traction', label: 'Traction splint', phrase: 'a traction splint' },
        { value: 'board', label: 'Padded board', phrase: 'a padded board splint' },
        { value: 'sling', label: 'Sling & swathe', phrase: 'a sling and swathe' },
        { value: 'pelvic', label: 'Pelvic binder', phrase: 'a pelvic binder' },
        { value: 'dressing', label: 'Dressing', phrase: 'a dressing and bandage' },
        { value: 'comfort', label: 'Position of comfort', phrase: 'positioning for comfort' },
      ],
    },
    { id: 'csmBefore', label: 'CMS before', type: 'select', options: INTACT_IMPAIRED },
    { id: 'csmAfter', label: 'CMS after', type: 'select', options: INTACT_IMPAIRED },
  ],
  narrative: [
    '{site|Injury} stabilized[ using {method}].',
    'Distal CMS[ {csmBefore} before][ and {csmAfter} after] stabilization.',
  ],
  findings: [],
};

export const transport: BlockDef = {
  id: 'transport',
  title: 'Transport',
  phase: 'scene',
  path: ['Scene'],
  keywords: ['toboggan', 'sled', 'snowmobile', 'whiskey', 'temple', 'ems', 'packaging'],
  fields: [
    {
      id: 'method',
      label: 'Method',
      type: 'select',
      options: [
        { value: 'toboggan', label: 'Toboggan', phrase: 'toboggan' },
        { value: 'snowmobile', label: 'Snowmobile', phrase: 'snowmobile' },
        { value: 'escort', label: 'Skied with escort', phrase: 'ski with a patroller escort' },
        { value: 'walk', label: 'Walked with assist', phrase: 'foot with assistance' },
        { value: 'lift', label: 'Lift', phrase: 'lift' },
      ],
    },
    {
      id: 'position',
      label: 'Position',
      type: 'select',
      options: [
        { value: 'supine', label: 'Supine', phrase: 'the supine position' },
        { value: 'semi', label: 'Semi-sitting', phrase: 'a semi-sitting position' },
        { value: 'lateral', label: 'Lateral', phrase: 'the lateral position' },
        { value: 'comfort', label: 'Comfort', phrase: 'a position of comfort' },
      ],
    },
    {
      id: 'packaging',
      label: 'Packaging',
      type: 'multiselect',
      options: [
        { value: 'blankets', label: 'Blankets' },
        { value: 'tarp', label: 'Tarp' },
        { value: 'vacuum', label: 'Vacuum mattress', phrase: 'a vacuum mattress' },
        { value: 'heat', label: 'Heat packs' },
      ],
    },
    {
      id: 'destination',
      label: 'Destination',
      type: 'select',
      options: [
        { value: 'whiskey', label: 'Whiskey', phrase: 'Whiskey' },
        { value: 'temple', label: 'Temple', phrase: 'Temple' },
        { value: 'ambulance', label: 'Direct to EMS', phrase: 'EMS' },
      ],
    },
    {
      id: 'monitored',
      label: 'No change en route',
      type: 'toggle',
      phrase: 'patient monitored en route with no change in condition',
      default: true,
    },
    timeField('arrival', 'Arrival time'),
  ],
  narrative: [
    'Patient packaged[ with {packaging}] and transported[ to {destination}][ by {method}][ in {position}].',
    '{monitored}.',
    'Arrived[ at {destination}] at {arrival!}.',
  ],
  findings: [],
};
