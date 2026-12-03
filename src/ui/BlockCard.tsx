import ArrowDownwardIcon from '@mui/icons-material/ArrowDownward';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Box, Card, Collapse, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import { useState } from 'react';
import { renderBlock } from '../engine/render';
import type { BlockDef, BlockInstance, Values } from '../engine/types';
import { FieldInput } from './FieldInput';

interface Props {
  def: BlockDef;
  inst: BlockInstance;
  index: number;
  isFirst: boolean;
  isLast: boolean;
  onChange: (values: Values) => void;
  onMove: (delta: -1 | 1) => void;
  onDuplicate: () => void;
  onRemove: () => void;
}

export function BlockCard({ def, inst, index, isFirst, isLast, onChange, onMove, onDuplicate, onRemove }: Props) {
  const [open, setOpen] = useState(true);
  const preview = (() => {
    const r = renderBlock(def, inst.values);
    return [...r.narrative, ...r.findings].join(' ');
  })();

  return (
    <Card variant="outlined">
      <Stack
        direction="row"
        sx={{ alignItems: 'center', px: 1.5, py: 0.5, bgcolor: 'grey.50', borderBottom: open ? 1 : 0, borderColor: 'divider' }}
      >
        <Box sx={{ flex: 1, minWidth: 0, cursor: 'pointer' }} onClick={() => setOpen(!open)}>
          <Typography sx={{ fontWeight: 600 }}>
            {index + 1}. {def.title}
          </Typography>
          {!open && (
            <Typography variant="body2" color="text.secondary" noWrap>
              {preview || 'Empty'}
            </Typography>
          )}
        </Box>
        <Tooltip title="Move up">
          <span>
            <IconButton disabled={isFirst} onClick={() => onMove(-1)}>
              <ArrowUpwardIcon />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Move down">
          <span>
            <IconButton disabled={isLast} onClick={() => onMove(1)}>
              <ArrowDownwardIcon />
            </IconButton>
          </span>
        </Tooltip>
        <Tooltip title="Duplicate">
          <IconButton onClick={onDuplicate}>
            <ContentCopyIcon />
          </IconButton>
        </Tooltip>
        <Tooltip title="Remove">
          <IconButton onClick={onRemove}>
            <DeleteOutlineIcon />
          </IconButton>
        </Tooltip>
        <IconButton onClick={() => setOpen(!open)}>{open ? <ExpandLessIcon /> : <ExpandMoreIcon />}</IconButton>
      </Stack>
      <Collapse in={open}>
        <Stack spacing={2} sx={{ p: 2 }}>
          {def.fields.map((f) => (
            <FieldInput
              key={f.id}
              field={f}
              value={inst.values[f.id]}
              onChange={(v) => onChange({ ...inst.values, [f.id]: v })}
            />
          ))}
        </Stack>
      </Collapse>
    </Card>
  );
}
