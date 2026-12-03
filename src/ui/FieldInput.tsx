import AccessibilityNewIcon from '@mui/icons-material/AccessibilityNew';
import { Box, Button, Chip, FormControlLabel, Stack, Switch, TextField, Typography } from '@mui/material';
import { GCS_SCALE } from '../engine/gcs';
import { gcsTotal, phraseFor } from '../engine/render';
import { useState } from 'react';
import { BodyMapDialog } from './BodyMapDialog';
import { ConfirmedRow } from './ConfirmedRow';
import { ConfirmPanel } from './ConfirmPanel';
import type { Field, FieldValue, GcsValue, Option } from '../engine/types';

interface Props {
  field: Field;
  value: FieldValue;
  onChange: (v: FieldValue) => void;
}

function Label({ field }: { field: Field }) {
  return (
    <Typography variant="caption" sx={{ fontWeight: 600, color: 'text.secondary', display: 'block', mb: 0.5 }}>
      {field.label}
      {field.hint && (
        <Box component="span" sx={{ fontWeight: 400, ml: 1 }}>
          {field.hint}
        </Box>
      )}
    </Typography>
  );
}

function ChipRow({
  options,
  isOn,
  onToggle,
  square = false,
}: {
  options: Option[];
  isOn: (v: string) => boolean;
  onToggle: (v: string) => void;
  /** Fixed-width buttons, for number scales. */
  square?: boolean;
}) {
  return (
    <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 0.75 }}>
      {options.map((o) => (
        <Chip
          key={o.value}
          label={o.label}
          color={isOn(o.value) ? 'secondary' : 'default'}
          variant={isOn(o.value) ? 'filled' : 'outlined'}
          onClick={() => onToggle(o.value)}
          sx={{ height: 40, fontSize: 15, px: 0.5, ...(square && { minWidth: 44 }) }}
        />
      ))}
    </Stack>
  );
}

function SiteInput({ field, value, onChange }: Props & { field: Extract<Field, { type: 'site' }> }) {
  const [open, setOpen] = useState(false);
  const text = typeof value === 'string' ? value : '';
  return (
    <Box>
      <Label field={field} />
      <Button
        fullWidth
        variant="outlined"
        color={text ? 'secondary' : 'inherit'}
        startIcon={<AccessibilityNewIcon />}
        onClick={() => setOpen(true)}
        sx={{ justifyContent: 'flex-start', textTransform: 'none', minHeight: 44, fontSize: 15 }}
      >
        {text || `Choose ${field.label.toLowerCase()}`}
      </Button>
      {open && (
        <BodyMapDialog
          label={field.label}
          multiple={field.multiple}
          value={text}
          onCancel={() => setOpen(false)}
          onDone={(t) => {
            onChange(t || undefined);
            setOpen(false);
          }}
        />
      )}
    </Box>
  );
}

const nowHHMM = () => new Date().toTimeString().slice(0, 5);

export function FieldInput({ field, value, onChange }: Props) {
  switch (field.type) {
    case 'select':
      return (
        <Box>
          <Label field={field} />
          <ChipRow
            options={field.options}
            isOn={(v) => value === v}
            // Tapping the selected chip clears it.
            onToggle={(v) => onChange(value === v ? undefined : v)}
          />
        </Box>
      );

    case 'multiselect': {
      const list = Array.isArray(value) ? value : [];
      return (
        <Box>
          <Label field={field} />
          <ChipRow
            options={field.options}
            isOn={(v) => list.includes(v)}
            onToggle={(v) =>
              onChange(list.includes(v) ? list.filter((x) => x !== v) : [...list, v])
            }
          />
        </Box>
      );
    }

    case 'confirm':
      return value === true ? (
        <ConfirmedRow field={field} />
      ) : (
        <Box>
          <Typography variant="body2" color="error" sx={{ fontWeight: 600, mb: 1 }}>
            Not confirmed: this block adds nothing to the narrative until you confirm.
          </Typography>
          <ConfirmPanel field={field} onConfirm={() => onChange(true)} />
        </Box>
      );

    case 'checklist': {
      const assessed = Array.isArray(value);
      const list = assessed ? value : [];
      return (
        <Box>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'baseline' }}>
            <Label field={field} />
            <Typography variant="body2" sx={{ fontWeight: 700 }}>
              {assessed ? phraseFor(field, list) : 'Not assessed'}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1} sx={{ alignItems: 'center', flexWrap: 'wrap' }}>
            <ChipRow
              options={field.options}
              isOn={(v) => list.includes(v)}
              onToggle={(v) =>
                onChange(
                  // First tap on an unassessed field starts from all ticked, minus this one.
                  !assessed
                    ? field.options.map((o) => o.value).filter((x) => x !== v)
                    : list.includes(v)
                      ? list.filter((x) => x !== v)
                      : field.options.map((o) => o.value).filter((x) => x === v || list.includes(x)),
                )
              }
            />
            {assessed ? (
              <Button size="small" onClick={() => onChange(undefined)}>
                Not assessed
              </Button>
            ) : (
              <Button size="small" onClick={() => onChange(field.options.map((o) => o.value))}>
                All
              </Button>
            )}
          </Stack>
        </Box>
      );
    }

    case 'text':
      return (
        <TextField
          fullWidth
          size="small"
          label={field.label}
          helperText={field.hint}
          multiline={field.multiline}
          minRows={field.multiline ? 2 : undefined}
          value={typeof value === 'string' ? value : ''}
          onChange={(e) => onChange(e.target.value)}
        />
      );

    case 'site':
      return <SiteInput field={field} value={value} onChange={onChange} />;

    case 'number':
      if (field.scale) {
        const { min, max } = field.scale;
        const nums = Array.from({ length: max - min + 1 }, (_, i) => String(min + i));
        return (
          <Box>
            <Label field={field} />
            <ChipRow
              options={nums.map((n) => ({ value: n, label: n }))}
              isOn={(v) => value === Number(v)}
              // Tapping the selected number clears it.
              onToggle={(v) => onChange(value === Number(v) ? undefined : Number(v))}
              square
            />
          </Box>
        );
      }
      return (
        <TextField
          size="small"
          type="number"
          label={field.label}
          sx={{ width: 140 }}
          slotProps={{ htmlInput: { inputMode: 'decimal' } }}
          value={typeof value === 'number' ? value : ''}
          onChange={(e) => onChange(e.target.value === '' ? undefined : Number(e.target.value))}
        />
      );

    case 'time':
      return (
        <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
          <TextField
            size="small"
            type="time"
            label={field.label}
            sx={{ width: 150 }}
            slotProps={{ inputLabel: { shrink: true } }}
            value={typeof value === 'string' ? value : ''}
            onChange={(e) => onChange(e.target.value)}
          />
          <Button size="small" variant="outlined" onClick={() => onChange(nowHHMM())}>
            Now
          </Button>
        </Stack>
      );

    case 'toggle':
      return (
        <FormControlLabel
          control={<Switch checked={value === true} onChange={(e) => onChange(e.target.checked)} />}
          label={field.label}
        />
      );

    case 'gcs': {
      const g = (value ?? {}) as GcsValue;
      const total = gcsTotal(g);
      return (
        <Box>
          <Label field={field} />
          <Stack spacing={1}>
            {(['e', 'v', 'm'] as const).map((k) => (
              <Box key={k}>
                <Typography variant="body2" sx={{ mb: 0.5 }}>
                  {GCS_SCALE[k].label}
                </Typography>
                <ChipRow
                  options={GCS_SCALE[k].options.map(([n, l]) => ({
                    value: String(n),
                    label: `${n} ${l}`,
                  }))}
                  isOn={(v) => g[k] === Number(v)}
                  onToggle={(v) =>
                    onChange({ ...g, [k]: g[k] === Number(v) ? undefined : Number(v) })
                  }
                />
              </Box>
            ))}
            <Typography variant="h6">GCS {total ?? '–'}/15</Typography>
          </Stack>
        </Box>
      );
    }
  }
}
