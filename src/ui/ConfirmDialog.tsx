import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { AppBar, Button, Dialog, DialogActions, DialogContent, IconButton, Stack, Toolbar, Typography } from '@mui/material';
import type { BlockDef } from '../engine/types';
import { ConfirmPanel, confirmFieldOf } from './ConfirmPanel';

interface Props {
  def: BlockDef;
  onConfirm: () => void;
  /** Back to the picker. */
  onBack: () => void;
}

/** Phone step before adding a block that needs a confirmation (e.g. medication contraindications). */
export function ConfirmDialog({ def, onConfirm, onBack }: Props) {
  const field = confirmFieldOf(def.fields);
  if (!field) return null;

  return (
    <Dialog fullScreen open onClose={onBack}>
      <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider', pt: 'env(safe-area-inset-top)' }}>
        <Toolbar>
          <IconButton edge="start" aria-label="Back" onClick={onBack}>
            <ArrowBackIcon />
          </IconButton>
          <Typography variant="h6" sx={{ flex: 1, ml: 1 }} noWrap>
            {def.title}
          </Typography>
        </Toolbar>
      </AppBar>
      <DialogContent>
        <ConfirmPanel field={field} onConfirm={onConfirm} hideActions />
      </DialogContent>
      <DialogActions sx={{ px: 2, pb: 'calc(16px + env(safe-area-inset-bottom))' }}>
        <Stack spacing={1} sx={{ width: 1 }}>
          <Button
            fullWidth
            variant="contained"
            color="success"
            size="large"
            startIcon={<CheckCircleIcon />}
            onClick={onConfirm}
            sx={{ py: 1.75 }}
          >
            {field.button}
          </Button>
          <Button fullWidth size="large" onClick={onBack}>
            Back
          </Button>
        </Stack>
      </DialogActions>
    </Dialog>
  );
}
