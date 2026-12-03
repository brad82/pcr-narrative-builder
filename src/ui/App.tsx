import HistoryIcon from '@mui/icons-material/History';
import NoteAddIcon from '@mui/icons-material/NoteAdd';
import ViewListIcon from '@mui/icons-material/ViewList';
import {
  AppBar,
  Badge,
  Box,
  Button,
  Container,
  ListItemText,
  Menu,
  MenuItem,
  Select,
  Paper,
  Tab,
  Tabs,
  TextField,
  Toolbar,
  Typography,
} from '@mui/material';
import { useEffect, useMemo, useState } from 'react';
import { getBlock } from '../blocks';
import { LICENCES } from '../engine/licence';
import { renderReport } from '../engine/render';
import {
  addBlock,
  duplicateBlock,
  moveBlock,
  newInstance,
  newReport,
  removeBlock,
  reportFromTemplate,
  setValues,
} from '../engine/report';
import type { Licence, Phase, Report } from '../engine/types';
import { loadCurrent, loadLicence, saveLicence, saveReport } from '../storage/reports';
import { TEMPLATES } from '../templates';
import { BlockList } from './BlockList';
import { HistoryDrawer } from './HistoryDrawer';
import { LicencePrompt } from './LicencePrompt';
import { OutputPane } from './OutputPane';

const isEmpty = (r: Report) => !r.scene.length && !r.base.length && !r.label;

export function App() {
  const [report, setReport] = useState<Report>(newReport);
  const [loaded, setLoaded] = useState(false);
  const [phase, setPhase] = useState<Phase>('scene');
  const [licence, setLicenceState] = useState<Licence | undefined>(loadLicence);
  const setLicence = (l: Licence) => {
    setLicenceState(l);
    saveLicence(l);
  };
  const [templateAnchor, setTemplateAnchor] = useState<HTMLElement | null>(null);
  const [historyOpen, setHistoryOpen] = useState(false);

  // Restore the report in progress.
  useEffect(() => {
    loadCurrent().then((r) => {
      if (r) setReport(r);
      setLoaded(true);
    });
  }, []);

  // Autosave (debounced). Empty reports are not kept in history.
  useEffect(() => {
    if (!loaded || isEmpty(report)) return;
    const t = setTimeout(() => saveReport(report), 300);
    return () => clearTimeout(t);
  }, [report, loaded]);

  const update = (fn: (r: Report) => Report) =>
    setReport((r) => ({ ...fn(r), updatedAt: Date.now() }));

  const generated = useMemo(() => renderReport(report, getBlock), [report]);

  const startNew = (r: Report = newReport()) => {
    setReport(r);
    setPhase('scene');
  };

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <AppBar position="sticky" color="primary">
        <Toolbar sx={{ gap: 1 }}>
          <Typography variant="h6" sx={{ flex: 1, fontWeight: 700 }}>
            PCR Narrative Builder
          </Typography>
          <Select
            size="small"
            value={licence ?? ''}
            onChange={(e) => setLicence(e.target.value as Licence)}
            inputProps={{ 'aria-label': 'Licence' }}
            sx={{
              color: 'inherit',
              '.MuiOutlinedInput-notchedOutline': { borderColor: 'rgba(255,255,255,0.5)' },
              '.MuiSvgIcon-root': { color: 'inherit' },
            }}
          >
            {LICENCES.map((l) => (
              <MenuItem key={l.id} value={l.id}>
                {l.label}
              </MenuItem>
            ))}
          </Select>
          <Button color="inherit" startIcon={<ViewListIcon />} onClick={(e) => setTemplateAnchor(e.currentTarget)}>
            Template
          </Button>
          <Button color="inherit" startIcon={<NoteAddIcon />} onClick={() => startNew()}>
            New
          </Button>
          <Button color="inherit" startIcon={<HistoryIcon />} onClick={() => setHistoryOpen(true)}>
            History
          </Button>
        </Toolbar>
      </AppBar>

      <Menu anchorEl={templateAnchor} open={!!templateAnchor} onClose={() => setTemplateAnchor(null)}>
        {TEMPLATES.map((t) => (
          <MenuItem
            key={t.id}
            onClick={() => {
              setTemplateAnchor(null);
              if (!isEmpty(report) && !confirm(`Start a new report from "${t.title}"? The current one stays in History.`)) return;
              startNew(reportFromTemplate(t, getBlock));
            }}
          >
            <ListItemText primary={t.title} secondary={t.description} />
          </MenuItem>
        ))}
      </Menu>

      <Container maxWidth={false} sx={{ py: 2 }}>
        <Box
          sx={{
            display: 'grid',
            gap: 2,
            gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' },
            alignItems: 'start',
          }}
        >
          {/* Inputs */}
          <Box>
            <TextField
              fullWidth
              size="small"
              label="Report label"
              helperText="For finding it in History, e.g. incident number. No patient names."
              value={report.label ?? ''}
              onChange={(e) => update((r) => ({ ...r, label: e.target.value || undefined }))}
              sx={{ mb: 1, bgcolor: 'background.paper' }}
            />
            <Paper variant="outlined" sx={{ mb: 2 }}>
              <Tabs value={phase} onChange={(_e, v: Phase) => setPhase(v)} variant="fullWidth">
                <Tab
                  value="scene"
                  label={
                    <Badge badgeContent={report.scene.length} color="secondary" sx={{ pr: 1.5 }}>
                      On Scene
                    </Badge>
                  }
                />
                <Tab
                  value="base"
                  label={
                    <Badge badgeContent={report.base.length} color="secondary" sx={{ pr: 1.5 }}>
                      At Base
                    </Badge>
                  }
                />
              </Tabs>
            </Paper>
            <BlockList
              key={phase}
              phase={phase}
              licence={licence ?? 'afa'}
              blocks={report[phase]}
              onAdd={(id, values) => update((r) => addBlock(r, phase, newInstance(id, getBlock, values)))}
              onChange={(uid, v) => update((r) => setValues(r, phase, uid, v))}
              onMove={(i, d) => update((r) => moveBlock(r, phase, i, d))}
              onDuplicate={(i) => update((r) => duplicateBlock(r, phase, i, getBlock))}
              onRemove={(uid) => update((r) => removeBlock(r, phase, uid))}
            />
          </Box>

          {/* Outputs */}
          <Box sx={{ position: { md: 'sticky' }, top: { md: 80 } }}>
            <OutputPane
              generated={generated}
              overrides={report.overrides ?? {}}
              onOverride={(key, text) =>
                update((r) => {
                  const o = { ...r.overrides };
                  if (text === undefined) delete o[key];
                  else o[key] = text;
                  return { ...r, overrides: o };
                })
              }
            />
          </Box>
        </Box>
      </Container>

      <LicencePrompt open={!licence} onPick={setLicence} />

      <HistoryDrawer
        open={historyOpen}
        currentId={report.id}
        onClose={() => setHistoryOpen(false)}
        onOpen={(r) => {
          startNew(r);
          setHistoryOpen(false);
        }}
        onDeletedCurrent={() => startNew()}
      />
    </Box>
  );
}
