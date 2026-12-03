import AddIcon from '@mui/icons-material/Add';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import {
  Avatar,
  Box,
  Button,
  Drawer,
  Fab,
  List,
  ListItemAvatar,
  ListItemButton,
  ListItemText,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import { DndContext, MouseSensor, TouchSensor, closestCenter, useSensor, useSensors } from '@dnd-kit/core';
import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useMemo, useRef, useState } from 'react';
import { blocksForPhase, getBlock } from '../blocks';
import { renderBlock } from '../engine/render';
import type { BlockDef, BlockInstance, Licence, Phase, Values } from '../engine/types';
import { BlockCard } from './BlockCard';
import { ConfirmDialog } from './ConfirmDialog';
import { confirmFieldOf } from './ConfirmPanel';
import { BlockEditDialog } from './BlockEditDialog';
import { BlockPicker } from './BlockPicker';

interface Props {
  phase: Phase;
  /** Only blocks this licence may use are offered in the picker. Blocks already added stay. */
  licence: Licence;
  blocks: BlockInstance[];
  /** Phone layout: one-line rows that open a full-screen editor; picker in a bottom sheet. */
  compact?: boolean;
  onAdd: (blockId: string, values?: Values) => void;
  onChange: (uid: string, values: Values) => void;
  onMove: (index: number, delta: -1 | 1) => void;
  /** Drag and drop (phone layout). */
  onReorder: (from: number, to: number) => void;
  onDuplicate: (index: number) => void;
  onRemove: (uid: string) => void;
}

export function BlockList(props: Props) {
  return props.compact ? <CompactBlockList {...props} /> : <WideBlockList {...props} />;
}

function WideBlockList({ phase, licence, blocks, onAdd, onChange, onMove, onDuplicate, onRemove }: Props) {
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

function CompactBlockList({ phase, licence, blocks, onAdd, onChange, onMove, onReorder, onDuplicate, onRemove }: Props) {
  // Touch and hold to drag, so an ordinary swipe still scrolls the page.
  const sensors = useSensors(
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
    useSensor(MouseSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
  );
  const dragged = useRef(false);
  const [picking, setPicking] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  /** Block waiting for its confirmation, shown full screen in place of the picker. */
  const [confirming, setConfirming] = useState<BlockDef | null>(null);
  /** Bumped after each add so the next pick starts at the top of the picker. */
  const [pickerKey, setPickerKey] = useState(0);
  const add = (id: string, values?: Values) => {
    onAdd(id, values);
    setPickerKey((k) => k + 1);
  };
  const available = useMemo(() => blocksForPhase(phase, licence), [phase, licence]);

  const editIndex = blocks.findIndex((b) => b.uid === editing);
  const editInst = blocks[editIndex];
  const editDef = editInst && getBlock(editInst.blockId);

  return (
    // Bottom padding keeps the last row clear of the Add button.
    <Box sx={{ pb: 10 }}>
      {blocks.length === 0 ? (
        <Typography color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
          No blocks yet. Tap Add block, or start from a template in Reports.
        </Typography>
      ) : (
        <Paper variant="outlined">
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragStart={() => (dragged.current = true)}
            onDragEnd={({ active, over }) => {
              // Let the click that ends a drag pass before rows open again.
              setTimeout(() => (dragged.current = false));
              if (!over || active.id === over.id) return;
              onReorder(
                blocks.findIndex((b) => b.uid === active.id),
                blocks.findIndex((b) => b.uid === over.id),
              );
            }}
            onDragCancel={() => (dragged.current = false)}
          >
            <SortableContext items={blocks.map((b) => b.uid)} strategy={verticalListSortingStrategy}>
              <List disablePadding>
                {blocks.map((inst, i) => {
                  const def = getBlock(inst.blockId);
                  if (!def) return null;
                  const r = renderBlock(def, inst.values);
                  return (
                    <SortableRow
                      key={inst.uid}
                      uid={inst.uid}
                      index={i}
                      title={def.title}
                      preview={[...r.narrative, ...r.findings].join(' ')}
                      divider={i < blocks.length - 1}
                      onOpen={() => {
                        if (!dragged.current) setEditing(inst.uid);
                      }}
                    />
                  );
                })}
              </List>
            </SortableContext>
          </DndContext>
        </Paper>
      )}

      <Fab
        variant="extended"
        color="secondary"
        onClick={() => setPicking(true)}
        sx={{ position: 'fixed', left: 16, right: 16, bottom: 'calc(72px + env(safe-area-inset-bottom))' }}
      >
        <AddIcon sx={{ mr: 1 }} />
        Add block
      </Fab>

      <Drawer
        anchor="bottom"
        open={picking}
        onClose={() => setPicking(false)}
        // Stays mounted so Back from a confirmation returns to the same folder.
        keepMounted
        slotProps={{ paper: { sx: { maxHeight: '90vh', borderTopLeftRadius: 12, borderTopRightRadius: 12, pb: 'env(safe-area-inset-bottom)' } } }}
      >
        <BlockPicker
          key={pickerKey}
          blocks={available}
          position={blocks.length + 1}
          autoFocus={false}
          onNeedsConfirm={(def) => {
            setPicking(false);
            setConfirming(def);
          }}
          onPick={(id, values) => {
            add(id, values);
            setPicking(false);
          }}
          onCancel={() => setPicking(false)}
        />
      </Drawer>

      {confirming && (
        <ConfirmDialog
          def={confirming}
          onBack={() => {
            setConfirming(null);
            setPicking(true);
          }}
          onConfirm={() => {
            const field = confirmFieldOf(confirming.fields)!;
            add(confirming.id, { [field.id]: true });
            setConfirming(null);
          }}
        />
      )}

      {editInst && editDef && (
        <BlockEditDialog
          def={editDef}
          inst={editInst}
          index={editIndex}
          count={blocks.length}
          onClose={() => setEditing(null)}
          onChange={(v) => onChange(editInst.uid, v)}
          onMove={(d) => onMove(editIndex, d)}
          onDuplicate={() => onDuplicate(editIndex)}
          onRemove={() => {
            setEditing(null);
            onRemove(editInst.uid);
          }}
        />
      )}
    </Box>
  );
}

interface RowProps {
  uid: string;
  index: number;
  title: string;
  preview: string;
  divider: boolean;
  onOpen: () => void;
}

/** One block on the phone list: tap to edit, touch and hold to drag. */
function SortableRow({ uid, index, title, preview, divider, onOpen }: RowProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: uid });
  return (
    <ListItemButton
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      divider={divider}
      onClick={onOpen}
      sx={{
        transform: CSS.Transform.toString(transform),
        transition,
        position: 'relative',
        zIndex: isDragging ? 1 : 'auto',
        bgcolor: 'background.paper',
        boxShadow: isDragging ? 6 : 'none',
        // No text selection or iOS callout on long press.
        userSelect: 'none',
        WebkitUserSelect: 'none',
        WebkitTouchCallout: 'none',
      }}
    >
      <ListItemAvatar sx={{ minWidth: 48 }}>
        <Avatar sx={{ width: 32, height: 32, fontSize: 14, bgcolor: 'secondary.main' }}>{index + 1}</Avatar>
      </ListItemAvatar>
      <ListItemText
        primary={title}
        secondary={preview || 'Empty'}
        slotProps={{ primary: { sx: { fontWeight: 600 } }, secondary: { noWrap: true } }}
      />
      <ChevronRightIcon color="action" />
    </ListItemButton>
  );
}
