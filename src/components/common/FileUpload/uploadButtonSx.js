// Neutral dashed upload button that avoids competing with primary Save CTAs.
export const UPLOAD_OUTLINE_BTN_SX = {
  '&&&': {
    minHeight: '36px !important',
    padding: '6px 14px !important',
    borderRadius: '8px !important',
    fontSize: '0.78rem !important',
    fontWeight: '600 !important',
    textTransform: 'none !important',
    background: '#f8fafc !important',
    color: '#334155 !important',
    border: '1.5px dashed #cbd5e1 !important',
    boxShadow: 'none !important',
  },
  '&&&::before': { display: 'none' },
  '&&& .MuiSvgIcon-root, &&& svg': { color: '#0f766e !important', filter: 'none !important' },
  '&&&:hover': {
    background: '#f0fdfa !important',
    color: '#0f766e !important',
    borderColor: '#0f766e !important',
    boxShadow: '0 2px 6px rgba(15, 118, 110, 0.12) !important',
  },
  '&&&.Mui-disabled': {
    background: '#f1f5f9 !important',
    color: '#94a3b8 !important',
    borderColor: '#e2e8f0 !important',
  },
};
