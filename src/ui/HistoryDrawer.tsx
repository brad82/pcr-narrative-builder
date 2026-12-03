import { Box, Drawer } from '@mui/material';
import type { Report } from '../engine/types';
import { HistoryList } from './HistoryList';

interface Props {
  open: boolean;
  currentId: string;
  onClose: () => void;
  onOpen: (r: Report) => void;
  onDeletedCurrent: () => void;
}

export function HistoryDrawer({ open, onClose, ...rest }: Props) {
  return (
    <Drawer anchor="right" open={open} onClose={onClose}>
      <Box sx={{ width: { xs: '100vw', sm: 420 }, p: 2 }}>
        {/* Mounted only while open, so the list reloads each time. */}
        {open && <HistoryList {...rest} />}
      </Box>
    </Drawer>
  );
}
