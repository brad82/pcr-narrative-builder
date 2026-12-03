import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import {
  Button,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Stack,
  Typography,
} from '@mui/material';
import { useEffect, useState } from 'react';
import { getBlock } from '../blocks';
import { renderReport } from '../engine/render';
import type { Report } from '../engine/types';
import { deleteAllReports, deleteReport, listReports } from '../storage/reports';

interface Props {
  currentId: string;
  onOpen: (r: Report) => void;
  onDeletedCurrent: () => void;
}

const fmt = (t: number) =>
  new Date(t).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });

/** Saved reports on this device. Reloads each time it mounts. */
export function HistoryList({ currentId, onOpen, onDeletedCurrent }: Props) {
  const [reports, setReports] = useState<Report[]>([]);

  const refresh = () => listReports().then(setReports);
  useEffect(() => {
    refresh();
  }, []);

  const remove = async (id: string) => {
    await deleteReport(id);
    if (id === currentId) onDeletedCurrent();
    refresh();
  };

  const removeAll = async () => {
    if (!confirm('Delete every saved report on this device?')) return;
    await deleteAllReports();
    onDeletedCurrent();
    refresh();
  };

  return (
    <>
      <Stack direction="row" sx={{ alignItems: 'center', mb: 1 }}>
        <Typography variant="h6" sx={{ flex: 1 }}>
          Saved reports
        </Typography>
        <Button color="error" disabled={!reports.length} onClick={removeAll}>
          Delete all
        </Button>
      </Stack>
      <Typography variant="body2" color="text.secondary">
        Stored on this device only.
      </Typography>
      <List>
        {reports.map((r) => {
          const first = renderReport(r, getBlock).onScene.split('. ')[0];
          return (
            <ListItem
              key={r.id}
              disablePadding
              secondaryAction={
                <IconButton edge="end" aria-label="Delete report" onClick={() => remove(r.id)}>
                  <DeleteOutlineIcon />
                </IconButton>
              }
            >
              <ListItemButton selected={r.id === currentId} onClick={() => onOpen(r)}>
                <ListItemText
                  primary={`${fmt(r.updatedAt)}${r.label ? ` · ${r.label}` : ''}`}
                  secondary={first || 'Empty report'}
                  slotProps={{ secondary: { noWrap: true } }}
                />
              </ListItemButton>
            </ListItem>
          );
        })}
      </List>
    </>
  );
}
