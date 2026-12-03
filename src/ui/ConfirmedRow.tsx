import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import { Box, Button, Collapse, Stack, Typography } from '@mui/material';
import { useState } from 'react';
import type { Field } from '../engine/types';

/** Compact "confirmed" state for a confirm field, with the list available on tap. */
export function ConfirmedRow({ field }: { field: Extract<Field, { type: 'confirm' }> }) {
  const [open, setOpen] = useState(false);
  return (
    <Box sx={{ border: 1, borderColor: 'success.main', borderRadius: 2, bgcolor: '#e8f5e9', px: 1.5, py: 1 }}>
      <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
        <CheckCircleIcon color="success" />
        <Typography sx={{ flex: 1, fontWeight: 600 }}>{field.label}: none met (confirmed)</Typography>
        <Button size="small" onClick={() => setOpen(!open)}>
          {open ? 'Hide list' : 'Show list'}
        </Button>
      </Stack>
      <Collapse in={open}>
        <Box component="ul" sx={{ m: 0, mt: 1, pl: 4 }}>
          {field.items.map((item) => (
            <Typography component="li" variant="body2" key={item}>
              {item}
            </Typography>
          ))}
        </Box>
      </Collapse>
    </Box>
  );
}
