import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import { Box, Button, Stack, Typography } from '@mui/material';
import type { Field } from '../engine/types';

type ConfirmField = Extract<Field, { type: 'confirm' }>;

interface Props {
  field: ConfirmField;
  onConfirm: () => void;
  /** Shown as a secondary button when given. */
  onCancel?: () => void;
  cancelLabel?: string;
  /** Leave out the buttons, for a parent that places its own (e.g. pinned to the bottom of a dialog). */
  hideActions?: boolean;
}

/** Lists the items (e.g. contraindications) and asks the patroller to confirm none apply. */
export function ConfirmPanel({ field, onConfirm, onCancel, cancelLabel = 'Back', hideActions = false }: Props) {
  return (
    <Box sx={{ border: 2, borderColor: 'warning.main', borderRadius: 2, bgcolor: '#fff8e1', p: 2 }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center', mb: 1 }}>
        <WarningAmberIcon color="warning" />
        <Typography sx={{ fontWeight: 700 }}>{field.prompt}</Typography>
      </Stack>
      <Typography variant="body2" sx={{ mb: 1 }}>
        Do not give if the patient meets any of these:
      </Typography>
      <Box component="ul" sx={{ m: 0, pl: 3, mb: hideActions ? 0 : 2 }}>
        {field.items.map((item) => (
          <Typography component="li" key={item} sx={{ py: 0.25 }}>
            {item}
          </Typography>
        ))}
      </Box>
      {!hideActions && (
      <Stack direction="row" spacing={1}>
        <Button
          variant="contained"
          color="success"
          size="large"
          startIcon={<CheckCircleIcon />}
          onClick={onConfirm}
          sx={{ flex: 1, py: 1.5 }}
        >
          {field.button}
        </Button>
        {onCancel && (
          <Button variant="outlined" size="large" onClick={onCancel}>
            {cancelLabel}
          </Button>
        )}
      </Stack>
      )}
    </Box>
  );
}

/** First confirm field of a block, if any. */
export function confirmFieldOf(fields: Field[]): ConfirmField | undefined {
  return fields.find((f): f is ConfirmField => f.type === 'confirm');
}
