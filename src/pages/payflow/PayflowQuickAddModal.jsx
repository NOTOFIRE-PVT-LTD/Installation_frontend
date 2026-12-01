import { useEffect, useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';
import { payflowApi } from '../../api/payflowApi';
import { useAppDispatch } from '../../app/hooks';
import { showSnackbar } from '../../features/ui/uiSlice';
import { PAYFLOW_TABS } from './payflowConfig';

const CANCEL_BTN_SX = {
  '&&&': {
    minHeight: '36px !important',
    padding: '6px 16px !important',
    borderRadius: '8px !important',
    background: '#ffffff !important',
    color: '#1e293b !important',
    border: '1px solid #cbd5e1 !important',
    boxShadow: 'none !important',
  },
  '&&&::before': { display: 'none' },
  '&&&:hover': { background: '#f8fafc !important', borderColor: '#94a3b8 !important' },
};

const SUBMIT_BTN_SX = {
  '&&&': {
    minHeight: '36px !important',
    padding: '6px 18px !important',
    borderRadius: '8px !important',
    background: '#2563eb !important',
    color: '#ffffff !important',
    border: '1px solid #1d4ed8 !important',
    boxShadow: '0 2px 6px rgba(37, 99, 235, 0.25) !important',
  },
  '&&&::before': { display: 'none' },
  '&&& .MuiSvgIcon-root': { color: '#ffffff !important', filter: 'none !important' },
  '&&&:hover': { background: '#1d4ed8 !important', color: '#ffffff !important' },
  '&&&.Mui-disabled': { background: '#93c5fd !important', color: '#ffffff !important', borderColor: '#93c5fd !important' },
};

function buildMasterSchema(fields) {
  const shape = {};
  fields.forEach((f) => {
    let rule = yup.string().trim();
    if (f.required) rule = rule.required(`${f.label} is required`);
    if (f.pattern) rule = rule.matches(f.pattern, { message: f.patternMessage, excludeEmptyString: true });
    shape[f.name] = rule;
  });
  return yup.object(shape);
}

function buildDefaults(fields, initialName) {
  return Object.fromEntries(
    fields.map((f) => {
      if (f.name === 'name' && initialName) {
        const clean = String(initialName).trim();
        return [f.name, f.uppercase ? clean.toUpperCase() : clean];
      }
      return [f.name, ''];
    })
  );
}

function QuickAddFieldList({ fields, control }) {
  return (
    <Stack spacing={2.25} sx={{ pt: 1 }}>
      {fields.map((f, index) => (
        <Controller
          key={f.name}
          name={f.name}
          control={control}
          render={({ field, fieldState: { error } }) => (
            <TextField
              {...field}
              onChange={(e) => field.onChange(f.uppercase ? e.target.value.toUpperCase() : e.target.value)}
              label={f.label}
              required={Boolean(f.required)}
              placeholder={f.placeholder}
              size="small"
              fullWidth
              autoFocus={index === 0}
              slotProps={{ inputLabel: { shrink: true }, htmlInput: f.maxLength ? { maxLength: f.maxLength } : undefined }}
              error={Boolean(error)}
              helperText={error?.message || f.helper}
            />
          )}
        />
      ))}
    </Stack>
  );
}

export default function PayflowQuickAddModal({ resource, initialName = '', onClose, onCreated }) {
  const dispatch = useAppDispatch();
  const [saving, setSaving] = useState(false);
  const tab = useMemo(() => PAYFLOW_TABS.find((t) => t.resource === resource) || null, [resource]);
  const fields = useMemo(() => tab?.fields || [], [tab]);
  const schema = useMemo(() => buildMasterSchema(fields), [fields]);

  const { control, handleSubmit, reset } = useForm({ resolver: yupResolver(schema), defaultValues: {} });

  useEffect(() => {
    if (tab) reset(buildDefaults(tab.fields, initialName));
  }, [tab, initialName, reset]);

  if (!tab) return null;

  const submit = handleSubmit(async (values) => {
    setSaving(true);
    try {
      const { data } = await payflowApi.create(tab.resource, values);
      dispatch(showSnackbar({ message: `${tab.singular} added successfully` }));
      onCreated(tab.resource, data.data);
      onClose();
    } catch (err) {
      dispatch(showSnackbar({ message: err.response?.data?.message || `Failed to add ${tab.singular.toLowerCase()}`, severity: 'error' }));
    } finally {
      setSaving(false);
    }
  });

  return (
    <Dialog
      open
      onClose={() => !saving && onClose()}
      fullWidth
      maxWidth="xs"
      PaperProps={{ sx: { background: '#ffffff !important', borderRadius: 3 } }}
    >
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 700, pb: 1 }}>
        Add New {tab.singular}
        <IconButton size="small" aria-label="Close" disabled={saving} onClick={onClose}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <QuickAddFieldList fields={fields} control={control} />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, pt: 1, gap: 1 }}>
        <Button variant="outlined" onClick={onClose} disabled={saving} sx={CANCEL_BTN_SX}>
          Cancel
        </Button>
        <Button
          variant="contained"
          startIcon={tab.resource === 'vendors' ? <AddIcon fontSize="small" /> : undefined}
          onClick={submit}
          disabled={saving}
          sx={SUBMIT_BTN_SX}
        >
          {saving ? 'Adding…' : `Add ${tab.singular}`}
        </Button>
      </DialogActions>
    </Dialog>
  );
}
