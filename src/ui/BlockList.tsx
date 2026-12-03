import AddIcon from '@mui/icons-material/Add';
import { Button, Stack, Typography } from '@mui/material';
import { useMemo, useState } from 'react';
import { blocksForPhase, getBlock } from '../blocks';
import type { BlockInstance, Licence, Phase, Values } from '../engine/types';
import { BlockCard } from './BlockCard';
import { BlockPicker } from './BlockPicker';

interface Props {
  phase: Phase;
  /** Only blocks this licence may use are offered in the picker. Blocks already added stay. */
  licence: Licence;
  blocks: BlockInstance[];
  onAdd: (blockId: string, values?: Values) => void;
  onChange: (uid: string, values: Values) => void;
  onMove: (index: number, delta: -1 | 1) => void;
  onDuplicate: (index: number) => void;
  onRemove: (uid: string) => void;
}

export function BlockList({ phase, licence, blocks, onAdd, onChange, onMove, onDuplicate, onRemove }: Props) {
  const [picking, setPicking] = useState(false);
  const available = useMemo(() => blocksForPhase(phase, licence), [phase, licence]);

  return (
    <Stack spacing={1.5}>
      {blocks.length === 0 && !picking && (
        <Typography color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
          No blocks yet. Add one below or pick a template.
        </Typography>
      )}
      {blocks.map((inst, i) => {
        const def = getBlock(inst.blockId);
        if (!def) return null;
        return (
          <BlockCard
            key={inst.uid}
            def={def}
            inst={inst}
            index={i}
            isFirst={i === 0}
            isLast={i === blocks.length - 1}
            onChange={(v) => onChange(inst.uid, v)}
            onMove={(d) => onMove(i, d)}
            onDuplicate={() => onDuplicate(i)}
            onRemove={() => onRemove(inst.uid)}
          />
        );
      })}

      {picking ? (
        <BlockPicker
          blocks={available}
          position={blocks.length + 1}
          onPick={(id, values) => {
            onAdd(id, values);
            setPicking(false);
          }}
          onCancel={() => setPicking(false)}
        />
      ) : (
        <Button
          variant="outlined"
          size="large"
          startIcon={<AddIcon />}
          onClick={() => setPicking(true)}
          sx={{ borderStyle: 'dashed', py: 1.5 }}
        >
          Add block
        </Button>
      )}
    </Stack>
  );
}
