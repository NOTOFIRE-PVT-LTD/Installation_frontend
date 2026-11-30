// Explicit project button styles that override the global gold glass theme.
export const PROJECT_PRIMARY_BTN_SX = {
  '&&&': {
    minHeight: '36px !important',
    padding: '6px 18px !important',
    borderRadius: '8px !important',
    fontSize: '0.8125rem !important',
    fontWeight: '600 !important',
    textTransform: 'none !important',
    background: '#0f766e !important',
    color: '#ffffff !important',
    border: '1px solid #0d665f !important',
    boxShadow: '0 2px 6px rgba(15, 118, 110, 0.24) !important',
  },
  '&&&::before': { display: 'none' },
  '&&& .MuiSvgIcon-root, &&& svg': { color: '#ffffff !important', filter: 'none !important' },
  '&&&:hover': {
    background: '#115e59 !important',
    color: '#ffffff !important',
    boxShadow: '0 4px 12px rgba(15, 118, 110, 0.32) !important',
  },
  '&&&.Mui-disabled': {
    background: '#cbd5e1 !important',
    color: '#64748b !important',
    borderColor: '#cbd5e1 !important',
    boxShadow: 'none !important',
  },
};

export const PROJECT_OUTLINE_TEAL_BTN_SX = {
  '&&&': {
    minHeight: '32px !important',
    padding: '4px 12px !important',
    borderRadius: '8px !important',
    fontSize: '0.75rem !important',
    fontWeight: '600 !important',
    textTransform: 'none !important',
    whiteSpace: 'nowrap',
    background: '#ffffff !important',
    color: '#0f766e !important',
    border: '1px solid rgba(15, 118, 110, 0.45) !important',
    boxShadow: '0 1px 2px rgba(15, 23, 42, 0.06) !important',
  },
  '&&&::before': { display: 'none' },
  '&&& .MuiSvgIcon-root, &&& svg': { color: '#0f766e !important', filter: 'none !important' },
  '&&&:hover': {
    background: '#f0fdfa !important',
    borderColor: '#0f766e !important',
    color: '#115e59 !important',
    boxShadow: '0 2px 6px rgba(15, 118, 110, 0.14) !important',
  },
};
