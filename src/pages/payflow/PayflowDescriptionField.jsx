import { Controller } from 'react-hook-form';
import Autocomplete from '@mui/material/Autocomplete';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';

const LABEL_SX = { '& .MuiInputLabel-root': { fontWeight: 600 } };
const LISTBOX_SX = { maxHeight: 240 };

function renderHistoryOption(props, option) {
  const { key, ...rest } = props;
  const label = String(option || '');
  return (
    <li key={key} {...rest} title={label}>
      <Typography variant="body2" noWrap sx={{ width: '100%', fontWeight: 500 }}>
        {label}
      </Typography>
    </li>
  );
}

function buildInputRenderer(error) {
  return (params) => (
    <TextField
      {...params}
      label="Item Description"
      required
      size="small"
      fullWidth
      placeholder="Enter or pick from recent descriptions..."
      error={Boolean(error)}
      helperText={error?.message}
      sx={LABEL_SX}
      slotProps={{
        inputLabel: { shrink: true },
        htmlInput: { ...params.inputProps, autoComplete: 'off' },
      }}
    />
  );
}

function DescriptionAutocomplete({ field, error, options }) {
  const value = field.value ?? '';
  return (
    <Autocomplete
      freeSolo
      openOnFocus
      selectOnFocus={false}
      clearOnBlur={false}
      handleHomeEndKeys
      options={options}
      value={value}
      inputValue={value}
      onInputChange={(_, next, reason) => {
        if (reason !== 'reset') field.onChange(next);
      }}
      onChange={(_, selected) => {
        if (typeof selected === 'string') field.onChange(selected);
      }}
      renderOption={renderHistoryOption}
      slotProps={{ listbox: { sx: LISTBOX_SX } }}
      renderInput={buildInputRenderer(error)}
    />
  );
}

export default function PayflowDescriptionField({ control, history = [] }) {
  return (
    <Controller
      name="description"
      control={control}
      render={({ field, fieldState: { error } }) => (
        <DescriptionAutocomplete field={field} error={error} options={history} />
      )}
    />
  );
}
