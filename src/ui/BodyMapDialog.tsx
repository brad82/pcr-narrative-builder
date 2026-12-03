import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { useId, useState } from 'react';
import { regionById, regionPhrase, regionsFromText, siteText } from '../blocks/bodyMap';
import { areasFor, DETAIL, OUTLINE, VIEW_H, VIEW_W, type View } from './bodyFigure';

/** Tappable body figure. Picked regions are tinted with the secondary colour. */
export function BodyAvatar({ view, picked, onTap }: { view: View; picked: string[]; onTap: (id: string) => void }) {
  const theme = useTheme();
  const uid = useId().replace(/:/g, '');
  const clip = `body-clip-${uid}`;
  const shade = `body-shade-${uid}`;
  const sideLabel = (screen: 'left' | 'right') => ((view === 'front') === (screen === 'left') ? 'R' : 'L');
  return (
    <Box
      component="svg"
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      sx={{ display: 'block', mx: 'auto', width: '100%', maxWidth: 320, maxHeight: '58vh', touchAction: 'manipulation' }}
    >
      <defs>
        <clipPath id={clip}>
          <path d={OUTLINE} />
        </clipPath>
        <linearGradient id={shade} x1="0" x2="1" y1="0" y2="0">
          <stop offset="0" stopColor="#e4e4e4" />
          <stop offset="0.5" stopColor="#fbfbfb" />
          <stop offset="1" stopColor="#e4e4e4" />
        </linearGradient>
      </defs>

      {(['left', 'right'] as const).map((screen) => (
        <text
          key={screen}
          x={screen === 'left' ? 14 : VIEW_W - 14}
          y={30}
          textAnchor="middle"
          fontSize={20}
          fontWeight={700}
          fill={theme.palette.text.secondary}
        >
          {sideLabel(screen)}
        </text>
      ))}

      <path d={OUTLINE} fill={`url(#${shade})`} />

      <g clipPath={`url(#${clip})`}>
        {areasFor(view).map(([id, d]) => {
          const region = regionById(id);
          return (
            <path
              key={id}
              d={d}
              fill={picked.includes(id) ? theme.palette.secondary.main : 'transparent'}
              fillOpacity={0.55}
              style={{ cursor: 'pointer' }}
              onClick={() => onTap(id)}
            >
              <title>{region ? regionPhrase(region) : id}</title>
            </path>
          );
        })}
      </g>

      <g fill="none" stroke="#c4c4c4" strokeWidth={0.8} strokeLinecap="round" pointerEvents="none">
        {DETAIL[view].map((d) => (
          <path key={d} d={d} />
        ))}
      </g>
      <path d={OUTLINE} fill="none" stroke="#a9a9a9" strokeWidth={1.1} pointerEvents="none" />
    </Box>
  );
}

// ---------- Dialog ----------

interface Props {
  label: string;
  multiple?: boolean;
  value: string;
  onCancel: () => void;
  onDone: (text: string) => void;
}

/** Mount only while open, so each opening starts from the current value. */
export function BodyMapDialog({ label, multiple = false, value, onCancel, onDone }: Props) {
  const theme = useTheme();
  const fullScreen = useMediaQuery(theme.breakpoints.down('sm'));
  const [view, setView] = useState<View>('front');
  const [picked, setPicked] = useState<string[]>(() => regionsFromText(value));
  const [text, setText] = useState(value);

  const tap = (id: string) => {
    const next = multiple
      ? picked.includes(id)
        ? picked.filter((x) => x !== id)
        : [...picked, id]
      : picked.length === 1 && picked[0] === id
        ? []
        : [id];
    setPicked(next);
    setText(siteText(next));
  };

  return (
    <Dialog open onClose={onCancel} fullScreen={fullScreen} fullWidth maxWidth="sm">
      <DialogTitle>{label}</DialogTitle>
      <DialogContent>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
          <ToggleButtonGroup
            exclusive
            size="small"
            value={view}
            onChange={(_, v: View | null) => v && setView(v)}
          >
            <ToggleButton value="front" sx={{ px: 2 }}>
              Front
            </ToggleButton>
            <ToggleButton value="back" sx={{ px: 2 }}>
              Back
            </ToggleButton>
          </ToggleButtonGroup>
          <Typography variant="caption" color="text.secondary">
            {multiple ? 'Tap one or more areas' : 'Tap the area'}
          </Typography>
        </Box>

        <BodyAvatar view={view} picked={picked} onTap={tap} />
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', textAlign: 'center', mb: 2 }}>
          {view === 'front' ? 'Facing you: patient’s right is on your left' : 'From behind: patient’s left is on your left'}
        </Typography>

        <TextField
          fullWidth
          size="small"
          label={label}
          helperText="Edit to add detail, e.g. distal, lateral"
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
      </DialogContent>
      <DialogActions>
        <Button
          color="inherit"
          onClick={() => {
            setPicked([]);
            setText('');
          }}
          sx={{ mr: 'auto' }}
        >
          Clear
        </Button>
        <Button onClick={onCancel}>Cancel</Button>
        <Button variant="contained" onClick={() => onDone(text.trim())}>
          Done
        </Button>
      </DialogActions>
    </Dialog>
  );
}
