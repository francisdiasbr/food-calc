import { createGlobalStyle } from 'styled-components';

export const GlobalStyle = createGlobalStyle`
  /* Paleta base — as telas referenciam estas variáveis em vez do hex literal */
  :root {
    --primary: #c05470;
    --primary-dark: #a84560;
    --primary-soft: #fbf0f3;
    --primary-border: #efbdca;
    --danger: #ef4444;
    --success: #16a34a;
    --text: #1e293b;
    --text-soft: #475569;
    --text-muted: #64748b;
    --text-faint: #94a3b8;
    --border: #e0d8ec;
    --border-strong: #d4c8e0;
    --border-soft: #ddd5ea;
    --surface: #ffffff;
    --surface-alt: #ede7f5;
    --surface-warm: #fdfaf8;
    --bg: #f0ecf8;
  }

  * {
    box-sizing: border-box;
    margin: 0;
    padding: 0;
  }

  body {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    background: var(--bg);
    color: var(--text);
    min-height: 100vh;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
`;
