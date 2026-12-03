import { CssBaseline, ThemeProvider, createTheme } from '@mui/material';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';

const theme = createTheme({
  palette: {
    primary: { main: '#b71c1c' },
    secondary: { main: '#1e3a5f' },
    background: { default: '#f4f5f7' },
  },
  shape: { borderRadius: 10 },
  components: {
    // Big tap targets for gloves and tablets.
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiToggleButton: { styleOverrides: { root: { textTransform: 'none', minHeight: 44 } } },
  },
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <App />
    </ThemeProvider>
  </StrictMode>,
);
