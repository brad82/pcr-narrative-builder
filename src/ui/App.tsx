import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import HistoryIcon from '@mui/icons-material/History';
import NoteAddIcon from '@mui/icons-material/NoteAdd';
import ViewListIcon from '@mui/icons-material/ViewList';
import {
  AppBar,
  Badge,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Button,
  Container,
  List,
  ListItemButton,
  ListItemText,
  ListSubheader,
  Menu,
  MenuItem,
  Select,
  Paper,
  Tab,
  Tabs,
  TextField,
  Toolbar,
  Typography,
  useMediaQuery,
  useTheme,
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
  reorderBlock,
  reportFromTemplate,
  setValues,
} from '../engine/report';
import type { Licence, Phase, Report, Template } from '../engine/types';
import { loadCurrent, loadLicence, saveLicence, saveReport } from '../storage/reports';
import { TEMPLATES } from '../templates';
import { BlockList } from './BlockList';
import { HistoryDrawer } from './HistoryDrawer';
import { HistoryList } from './HistoryList';
import { LicencePrompt } from './LicencePrompt';
import { OutputPane } from './OutputPane';

const isEmpty = (r: Report) => !r.scene.length && !r.base.length && !r.label;

/** Phone sections, shown one at a time with a bottom tab bar. */
type View = 'build' | 'narrative' | 'reports';

export function App() {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('md'));

  const [report, setReport] = useState<Report>(newReport);
  const [loaded, setLoaded] = useState(false);
  const [phase, setPhase] = useState<Phase>('scene');
  const [view, setView] = useState<View>('build');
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
    setView('build');
  };

  const startFromTemplate = (t: Template) => {
    if (!isEmpty(report) && !confirm(`Start a new report from "${t.title}"? The current one stays in History.`)) return;
    startNew(reportFromTemplate(t, getBlock));
  };

  const licenceSelect = (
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
  );

  const labelField = (
    <TextField
      fullWidth
      size="small"
      label="Report label"
      helperText="For finding it in History, e.g. incident number. No patient names."
      value={report.label ?? ''}
      onChange={(e) => update((r) => ({ ...r, label: e.target.value || undefined }))}
      sx={{ mb: 1, bgcolor: 'background.paper' }}
    />
  );

  const phaseTabs = (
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
  );

  const blockList = (
    <BlockList
      key={phase}
      phase={phase}
      licence={licence ?? 'afa'}
      blocks={report[phase]}
      compact={phone}
      onAdd={(id, values) => update((r) => addBlock(r, phase, newInstance(id, getBlock, values)))}
      onChange={(uid, v) => update((r) => setValues(r, phase, uid, v))}
      onMove={(i, d) => update((r) => moveBlock(r, phase, i, d))}
      onReorder={(from, to) => update((r) => reorderBlock(r, phase, from, to))}
      onDuplicate={(i) => update((r) => duplicateBlock(r, phase, i, getBlock))}
      onRemove={(uid) => update((r) => removeBlock(r, phase, uid))}
    />
  );

  const outputPane = (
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
  );

  if (phone) {
    return (
      <Box sx={{ minHeight: '100vh', pb: 'calc(72px + env(safe-area-inset-bottom))' }}>
        <AppBar position="sticky" color="primary" sx={{ pt: 'env(safe-area-inset-top)' }}>
          <Toolbar sx={{ gap: 1 }}>
            <Typography variant="h6" sx={{ flex: 1, fontWeight: 700 }} noWrap>
              {view === 'build' ? 'Report' : view === 'narrative' ? 'Narrative' : 'Reports'}
            </Typography>
            {licenceSelect}
          </Toolbar>
        </AppBar>

        <Container sx={{ py: 2 }}>
          {view === 'build' && (
            <>
              {labelField}
              {phaseTabs}
              {blockList}
            </>
          )}

          {view === 'narrative' && outputPane}

          {view === 'reports' && (
            <>
              <Button fullWidth size="large" variant="contained" startIcon={<NoteAddIcon />} onClick={() => startNew()}>
                New blank report
              </Button>
              <Paper variant="outlined" sx={{ my: 2 }}>
                <List subheader={<ListSubheader>Start from a template</ListSubheader>}>
                  {TEMPLATES.map((t) => (
                    <ListItemButton key={t.id} onClick={() => startFromTemplate(t)}>
                      <ListItemText primary={t.title} secondary={t.description} />
                    </ListItemButton>
                  ))}
                </List>
              </Paper>
              <HistoryList
                currentId={report.id}
                onOpen={(r) => startNew(r)}
                onDeletedCurrent={() => startNew()}
              />
            </>
          )}
        </Container>

        <Paper
          elevation={8}
          sx={{ position: 'fixed', left: 0, right: 0, bottom: 0, pb: 'env(safe-area-inset-bottom)', zIndex: 'appBar' }}
        >
          <BottomNavigation showLabels value={view} onChange={(_e, v: View) => setView(v)}>
            <BottomNavigationAction value="build" label="Build" icon={<ViewListIcon />} />
            <BottomNavigationAction value="narrative" label="Narrative" icon={<DescriptionOutlinedIcon />} />
            <BottomNavigationAction value="reports" label="Reports" icon={<HistoryIcon />} />
          </BottomNavigation>
        </Paper>

        <LicencePrompt open={!licence} onPick={setLicence} />
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh' }}>
      <AppBar position="sticky" color="primary">
        <Toolbar sx={{ gap: 1 }}>
          <Typography variant="h6" sx={{ flex: 1, fontWeight: 700 }}>
            PCR Narrative Builder
          </Typography>
          {licenceSelect}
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
              startFromTemplate(t);
            }}
          >
            <ListItemText primary={t.title} secondary={t.description} />
          </MenuItem>
        ))}
      </Menu>

      <Container maxWidth={false} sx={{ py: 2 }}>
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: '1fr 1fr', alignItems: 'start' }}>
          {/* Inputs */}
          <Box>
            {labelField}
            {phaseTabs}
            {blockList}
          </Box>

          {/* Outputs */}
          <Box sx={{ position: 'sticky', top: 80 }}>{outputPane}</Box>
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
