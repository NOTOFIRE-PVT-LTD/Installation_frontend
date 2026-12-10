import { useState } from 'react';
import { Controller } from 'react-hook-form';
import Autocomplete, { createFilterOptions } from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import AddIcon from '@mui/icons-material/Add';

const LABEL_SX = { '& .MuiInputLabel-root': { fontWeight: 600 } };
const defaultFilter = createFilterOptions();

const QUICK_ADD_LINK_SX = {
  '&&&': {
    minHeight: '22px !important',
    padding: '0 4px !important',
    border: 'none !important',
    background: 'transparent !important',
    boxShadow: 'none !important',
    color: '#2563eb !important',
    fontSize: '0.72rem !important',
    fontWeight: '600 !important',
    textTransform: 'none !important',
    justifyContent: 'flex-start',
  },
  '&&&::before': { display: 'none' },
  '&&& .MuiSvgIcon-root': { color: '#2563eb !important', fontSize: 14, filter: 'none !important' },
  '&&&:hover': { background: 'rgba(37, 99, 235, 0.08) !important', boxShadow: 'none !important' },
};

function optionValue(opt) {
  if (opt && typeof opt === 'object') return opt.value ?? opt.label ?? '';
  return opt || '';
}

function optionLabel(opt) {
  if (opt && typeof opt === 'object') return opt.label || '';
  return String(opt || '');
}

function appendQuickAddOption(options, params, singular) {
  const filtered = defaultFilter(options, params);
  const typed = (params.inputValue || '').trim();
  const exists = options.some((opt) => optionLabel(opt).toLowerCase() === typed.toLowerCase());
  if (!exists) {
    filtered.push({
      __addNew: true,
      inputValue: typed,
      label: typed ? `Add "${typed.toUpperCase()}" as new ${singular}` : `Add New ${singular}`,
    });
  }
  return filtered;
}

function renderQuickAddOption(props, option) {
  const { key, ...rest } = props;
  if (typeof option === 'object' && option?.__addNew) {
    return (
      <li key={key} {...rest}>
        <Stack direction="row" alignItems="center" spacing={0.75} sx={{ color: '#2563eb', fontWeight: 600 }}>
          <AddIcon sx={{ fontSize: 16 }} />
          <span>{option.label}</span>
        </Stack>
      </li>
    );
  }
  return <li key={key} {...rest}>{String(option)}</li>;
}

function QuickAddActionRow({ label, onClick }) {
  return (
    <Box sx={{ mt: 0.35, display: 'flex', justifyContent: 'flex-end' }}>
      <Button size="small" startIcon={<AddIcon />} onClick={onClick} sx={QUICK_ADD_LINK_SX}>
        {label}
      </Button>
    </Box>
  );
}

export function FormTextField({ control, name, label, extra = {} }) {
  const { helperText: extraHelper, slotProps: extraSlots, ...restExtra } = extra;
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <TextField
          {...field}
          label={label}
          size="small"
          fullWidth
          error={Boolean(error)}
          helperText={error?.message || extraHelper}
          sx={LABEL_SX}
          slotProps={{ inputLabel: { shrink: true }, ...extraSlots }}
          {...restExtra}
        />
      )}
    />
  );
}

export function FormSelectField({ control, name, label, items, required = false, emptyLabel }) {
  const options = items.map((i) => (typeof i === 'string' ? { value: i, label: i } : i));
  return (
    <FormTextField
      control={control}
      name={name}
      label={label}
      extra={{
        select: true,
        required,
        slotProps: { inputLabel: { shrink: true }, select: { displayEmpty: true } },
        children: [
          <MenuItem key="__empty" value="" sx={{ color: 'text.disabled' }}>
            {emptyLabel || `Select ${label.toLowerCase()}`}
          </MenuItem>,
          ...options.map((o) => (
            <MenuItem key={o.value} value={o.value}>
              {o.label}
            </MenuItem>
          )),
        ],
      }}
    />
  );
}

export function FormComboField({ control, name, label, options, placeholder, required = true, addLabel, onQuickAdd }) {
  const singular = addLabel || label;
  const [typedText, setTypedText] = useState('');
  const list = options || [];
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => {
        const selected = field.value
          ? list.find((opt) => optionValue(opt) === field.value) ?? field.value
          : null;
        return (
          <Box>
            <Autocomplete
              options={list}
              value={selected}
              getOptionLabel={optionLabel}
              isOptionEqualToValue={(opt, val) => optionValue(opt) === optionValue(val)}
              filterOptions={onQuickAdd ? (opts, params) => appendQuickAddOption(opts, params, singular) : undefined}
              renderOption={onQuickAdd ? renderQuickAddOption : undefined}
              onInputChange={(_, val, reason) => {
                if (reason === 'input') setTypedText(val);
                if (reason === 'clear') setTypedText('');
              }}
              onChange={(_, v) => {
                if (typeof v === 'object' && v?.__addNew) {
                  onQuickAdd?.(v.inputValue || typedText);
                  return;
                }
                setTypedText('');
                field.onChange(optionValue(v));
              }}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={label}
                  required={required}
                  placeholder={placeholder}
                  size="small"
                  error={Boolean(error)}
                  helperText={error?.message}
                  sx={LABEL_SX}
                  slotProps={{ inputLabel: { shrink: true } }}
                />
              )}
            />
            {onQuickAdd && (
              <QuickAddActionRow label={`Add New ${singular}`} onClick={() => onQuickAdd(typedText || field.value || '')} />
            )}
          </Box>
        );
      }}
    />
  );
}

export function VendorAutocompleteField({ control, vendorOptions, onVendorInput, onQuickAddVendor }) {
  const names = vendorOptions.map((v) => v.name);
  return (
    <Controller
      name="vendor"
      control={control}
      render={({ field, fieldState: { error } }) => (
        <Box>
          <Autocomplete
            freeSolo
            forcePopupIcon
            options={names}
            inputValue={field.value}
            getOptionLabel={(opt) => (typeof opt === 'object' ? opt?.label || '' : String(opt || ''))}
            filterOptions={(opts, params) => appendQuickAddOption(opts, params, 'Vendor')}
            renderOption={renderQuickAddOption}
            onInputChange={(_, v, reason) => {
              if (reason !== 'reset') onVendorInput(v);
            }}
            onChange={(_, v) => {
              if (typeof v === 'object' && v?.__addNew) {
                onQuickAddVendor?.(v.inputValue || field.value || '');
                return;
              }
              if (typeof v === 'string') onVendorInput(v);
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Vendor Name"
                required
                placeholder="Type to search vendors..."
                size="small"
                error={Boolean(error)}
                helperText={error?.message || 'Type to search vendors or add new one'}
                sx={LABEL_SX}
                slotProps={{ inputLabel: { shrink: true } }}
              />
            )}
          />
          {onQuickAddVendor && (
            <QuickAddActionRow label="Add New Vendor" onClick={() => onQuickAddVendor(field.value || '')} />
          )}
        </Box>
      )}
    />
  );
}
