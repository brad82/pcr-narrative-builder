import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import CloseIcon from '@mui/icons-material/Close';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import {
  AppBar,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  IconButton,
  Paper,
  Stack,
  Toolbar,
  Typography,
} from '@mui/material';
import { renderBlock } from '../engine/render';
import type { BlockDef, BlockInstance, Values } from '../engine/types';
import { FieldInput } from './FieldInput';

interface Props {
  def: BlockDef;
  inst: BlockInstance;
  index: number;
  count: number;
  onClose: () => void;
  onChange: (values: Values) => void;
  onMove: (delta: -1 | 1) => void;
  onDuplicate: () => void;
  onRemove: () => void;
}

/** Phone editor for one block: full screen, actions along the bottom. */
export function BlockEditDialog({ def, inst, index, count, onClose, onChange, onMove, onDuplicate, onRemove }: Props) {
  const r = renderBlock(def, inst.values);
  const preview = [...r.narrative, ...r.findings].join(' ');

  return (
    <Dialog fullScreen open onClose={onClose}>
      <AppBar position="sticky" color="inherit" elevation={0} sx={{ borderBottom: 1, borderColor: 'divider', pt: 'env(safe-area-inset-top)' }}>
        <Toolbar>
          <IconButton edge="start" aria-label="Close" onClick={onClose}>
            <CloseIcon />
          </IconButton>
          <Typography sx={{ flex: 1, ml: 1 }} noWrap>
            {index + 1}. {def.title}
          </Typography>
          <Button variant="contained" onClick={onClose}>
            Done
          </Button>
        </Toolbar>
      </AppBar>
      <DialogContent>
        <Stack spacing={2}>
          {def.fields.map((f) => (
            <FieldInput
              key={f.id}
              field={f}
              value={inst.values[f.id]}
              onChange={(v) => onChange({ ...inst.values, [f.id]: v })}
            />
          ))}
        </Stack>
      </DialogContent>
      <Paper square variant="outlined" sx={{ px: 2, py: 1, borderLeft: 0, borderRight: 0, bgcolor: 'grey.50' }}>
        <Typography variant="body2" color="text.secondary">
          {preview || 'Fill in fields to add text.'}
        </Typography>
      </Paper>
      <DialogActions sx={{ justifyContent: 'space-between', pb: 'calc(8px + env(safe-area-inset-bottom))' }}>
        <Button startIcon={<ArrowUpwardIcon />} disabled={index === 0} onClick={() => onMove(-1)}>
          Up
        </Button>
        <Button startIcon={<ArrowDownwardIcon />} disabled={index === count - 1} onClick={() => onMove(1)}>
          Down
        </Button>
        <Button startIcon={<ContentCopyIcon />} onClick={onDuplicate}>
          Copy
        </Button>
        <Button color="error" startIcon={<DeleteOutlineIcon />} onClick={onRemove}>
          Remove
        </Button>
      </DialogActions>
    </Dialog>
  );
}
