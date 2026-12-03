import CheckIcon from '@mui/icons-material/Check';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import { Button, Chip, Paper, Stack, TextField, Typography } from '@mui/material';
import { useState } from 'react';
import type { RenderedReport } from '../engine/types';

const BOXES: { key: keyof RenderedReport; title: string }[] = [
  { key: 'signsSymptoms', title: 'Signs / Symptoms' },
  { key: 'onScene', title: 'First Aid on Scene' },
  { key: 'atBase', title: 'First Aid at Base' },
];

interface Props {
  generated: RenderedReport;
  overrides: Partial<RenderedReport>;
  onOverride: (key: keyof RenderedReport, text: string | undefined) => void;
}

export function OutputPane({ generated, overrides, onOverride }: Props) {
  const [copied, setCopied] = useState<string | null>(null);

  const copy = async (key: string, text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(key);
    setTimeout(() => setCopied((c) => (c === key ? null : c)), 1500);
  };

  const texts = BOXES.map(({ key }) => overrides[key] ?? generated[key]);
  /** Every box that has text, each under its heading, for pasting in one go. */
  const all = BOXES.map(({ title }, i) => (texts[i] ? `${title}\n${texts[i]}` : ''))
    .filter(Boolean)
    .join('\n\n');

  return (
    <Stack spacing={2}>
      <Button
        variant="outlined"
        size="large"
        startIcon={copied === 'all' ? <CheckIcon /> : <ContentCopyIcon />}
        disabled={!all}
        onClick={() => copy('all', all)}
      >
        {copied === 'all' ? 'Copied' : 'Copy all'}
      </Button>
      {BOXES.map(({ key, title }) => {
        const edited = overrides[key] !== undefined;
        const text = overrides[key] ?? generated[key];
        return (
          <Paper key={key} variant="outlined" sx={{ p: 2 }}>
            <Stack direction="row" useFlexGap sx={{ alignItems: 'center', flexWrap: 'wrap', gap: 1, mb: 1 }}>
              <Typography variant="subtitle1" sx={{ fontWeight: 700, flex: 1 }}>
                {title}
              </Typography>
              {edited && (
                <Chip
                  size="small"
                  color="warning"
                  icon={<RestartAltIcon />}
                  label="Edited: tap to regenerate"
                  onClick={() => onOverride(key, undefined)}
                />
              )}
              <Button
                variant="contained"
                startIcon={copied === key ? <CheckIcon /> : <ContentCopyIcon />}
                disabled={!text}
                onClick={() => copy(key, text)}
              >
                {copied === key ? 'Copied' : 'Copy'}
              </Button>
            </Stack>
            <TextField
              fullWidth
              multiline
              minRows={4}
              value={text}
              placeholder="Add blocks to generate text"
              onChange={(e) => onOverride(key, e.target.value)}
              helperText={edited ? 'Manual edit: changes to blocks will not update this box until you regenerate.' : undefined}
            />
          </Paper>
        );
      })}
    </Stack>
  );
}
