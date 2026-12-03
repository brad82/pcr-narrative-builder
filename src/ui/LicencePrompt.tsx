import { Dialog, DialogContent, DialogTitle, List, ListItemButton, ListItemText, Typography } from '@mui/material';
import { LICENCES } from '../engine/licence';
import type { Licence } from '../engine/types';

interface Props {
  open: boolean;
  onPick: (l: Licence) => void;
}

/** First-launch question. No onClose, so Escape and backdrop clicks can't dismiss it: the block picker depends on it. */
export function LicencePrompt({ open, onPick }: Props) {
  return (
    <Dialog open={open} fullWidth maxWidth="xs">
      <DialogTitle>What is your training level?</DialogTitle>
      <DialogContent sx={{ px: 0 }}>
        <Typography variant="body2" color="text.secondary" sx={{ px: 3, pb: 1 }}>
          This sets which medications you can add. Change it any time from the top bar.
        </Typography>
        <List>
          {LICENCES.map((l) => (
            <ListItemButton key={l.id} sx={{ minHeight: 52, px: 3 }} onClick={() => onPick(l.id)}>
              <ListItemText primary={l.label} />
            </ListItemButton>
          ))}
        </List>
      </DialogContent>
    </Dialog>
  );
}
