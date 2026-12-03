import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import CloseIcon from '@mui/icons-material/Close';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import SearchIcon from '@mui/icons-material/Search';
import {
  Box,
  Card,
  IconButton,
  InputAdornment,
  List,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { useMemo, useState } from 'react';
import { buildTree, countBlocks, folderAt, searchBlocks } from '../blocks/tree';
import type { BlockDef, Values } from '../engine/types';
import { ConfirmPanel, confirmFieldOf } from './ConfirmPanel';

interface Props {
  /** Blocks allowed in this phase. */
  blocks: BlockDef[];
  /** Number shown in the title, e.g. 4 for "4. New block". */
  position: number;
  /** values carries any confirmations made in the picker. */
  onPick: (blockId: string, values?: Values) => void;
  onCancel: () => void;
  /** When given, blocks that need a confirmation are handed here instead of confirmed inside the picker. */
  onNeedsConfirm?: (def: BlockDef) => void;
  /** Focus search on open. Off on phones, where the keyboard would cover the folders. */
  autoFocus?: boolean;
}

const rowSx = { minHeight: 52 };

/** Inline placeholder card: drill down through folders or search, then pick a block. */
export function BlockPicker({ blocks, position, onPick: onPicked, onCancel, onNeedsConfirm, autoFocus = true }: Props) {
  const [query, setQuery] = useState('');
  const [path, setPath] = useState<string[]>([]);
  /** Block waiting for its confirmation (e.g. contraindications) before it is added. */
  const [pending, setPending] = useState<BlockDef | null>(null);

  const onPick = (id: string) => {
    const def = blocks.find((b) => b.id === id);
    if (def && confirmFieldOf(def.fields)) {
      if (onNeedsConfirm) onNeedsConfirm(def);
      else setPending(def);
    }
    else onPicked(id);
  };

  const root = useMemo(() => buildTree(blocks), [blocks]);
  const folder = folderAt(root, path) ?? root;
  const results = useMemo(() => searchBlocks(blocks, query), [blocks, query]);
  const searching = query.trim() !== '';

  return (
    <Card variant="outlined" sx={{ borderColor: 'secondary.main', borderWidth: 2 }}>
      <Stack
        direction="row"
        sx={{ alignItems: 'center', px: 1.5, py: 0.5, bgcolor: 'grey.50', borderBottom: 1, borderColor: 'divider' }}
      >
        <Typography sx={{ fontWeight: 600, flex: 1 }}>
          {position}. {pending ? pending.title : 'New block'}
        </Typography>
        <IconButton aria-label="Cancel" onClick={onCancel}>
          <CloseIcon />
        </IconButton>
      </Stack>

      {pending ? (
        <Box sx={{ p: 1.5 }}>
          {(() => {
            const field = confirmFieldOf(pending.fields)!;
            return (
              <ConfirmPanel
                field={field}
                onConfirm={() => onPicked(pending.id, { [field.id]: true })}
                onCancel={() => setPending(null)}
              />
            );
          })()}
        </Box>
      ) : (
      <>
      <Box sx={{ p: 1.5, pb: 0 }}>
        <TextField
          fullWidth
          autoFocus={autoFocus}
          size="small"
          placeholder="Search blocks…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Escape') onCancel();
            if (e.key === 'Enter' && results[0]) onPick(results[0].id);
          }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            },
          }}
        />
      </Box>

      {searching ? (
        <List dense={false}>
          {results.length === 0 && (
            <Typography color="text.secondary" sx={{ px: 2, py: 1.5 }}>
              No blocks match “{query.trim()}”.
            </Typography>
          )}
          {results.map((b) => (
            <ListItemButton key={b.id} sx={rowSx} onClick={() => onPick(b.id)}>
              <ListItemText primary={b.title} secondary={b.path.join(' › ')} />
            </ListItemButton>
          ))}
        </List>
      ) : (
        <List dense={false}>
          {path.length > 0 && (
            <ListItemButton
              sx={{ ...rowSx, borderBottom: 1, borderColor: 'divider' }}
              onClick={() => setPath(path.slice(0, -1))}
            >
              <ListItemIcon sx={{ minWidth: 36 }}>
                <ChevronLeftIcon />
              </ListItemIcon>
              <ListItemText
                primary={path[path.length - 1]}
                secondary={path.length > 1 ? path.slice(0, -1).join(' › ') : 'All blocks'}
                slotProps={{ primary: { sx: { fontWeight: 600 } } }}
              />
            </ListItemButton>
          )}
          {folder.folders.map((f) => (
            <ListItemButton key={`f-${f.name}`} sx={rowSx} onClick={() => setPath([...path, f.name])}>
              <ListItemIcon sx={{ minWidth: 36 }}>
                <FolderOutlinedIcon />
              </ListItemIcon>
              <ListItemText primary={f.name} />
              <Typography variant="body2" color="text.secondary" sx={{ mr: 0.5 }}>
                {countBlocks(f)}
              </Typography>
              <ChevronRightIcon color="action" />
            </ListItemButton>
          ))}
          {folder.blocks.map((b) => (
            <ListItemButton key={b.id} sx={rowSx} onClick={() => onPick(b.id)}>
              <ListItemIcon sx={{ minWidth: 36 }} />
              <ListItemText primary={b.title} />
            </ListItemButton>
          ))}
        </List>
      )}
      </>
      )}
    </Card>
  );
}
