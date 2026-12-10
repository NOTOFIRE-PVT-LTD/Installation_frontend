import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { FormTextField } from './PayflowRequestFields';
import { computeBalanceAmount, formatInr } from './payflowRequestConfig';

const LABEL_SX = { '& .MuiInputLabel-root': { fontWeight: 600 } };
const MONEY_GRID_SX = { display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' } };

function balanceHelperText(hasOutstanding, balance) {
  if (!hasOutstanding) return 'Balance (0 − Payment)';
  if (balance < 0) return 'Advance / excess balance (Total Outstanding − Payment)';
  return 'Remaining balance (Total Outstanding − Payment)';
}

export default function PayflowAmountSection({ control, totalOutstanding, amount }) {
  const hasOutstanding = totalOutstanding !== '' && totalOutstanding != null;
  const hasPayment = amount !== '' && amount != null;
  const hasInputs = hasOutstanding || hasPayment;
  const balance = computeBalanceAmount(hasOutstanding ? totalOutstanding : 0, amount);

  return (
    <Box sx={{ bgcolor: 'action.hover', borderRadius: 2, p: 2, border: '1px solid', borderColor: 'divider' }}>
      <Typography variant="body2" sx={{ fontWeight: 700, mb: 1.5 }}>
        Amount Summary (Total Outstanding → Payment → Balance)
      </Typography>
      <Box sx={MONEY_GRID_SX}>
        <FormTextField
          control={control}
          name="totalOutstanding"
          label="Total Outstanding Amount (₹)"
          extra={{
            type: 'number',
            placeholder: 'Optional',
            helperText: 'Optional — leave blank to enter payment directly',
            slotProps: { inputLabel: { shrink: true }, htmlInput: { min: 0, step: 'any' } },
          }}
        />
        <FormTextField
          control={control}
          name="amount"
          label="Payment Amount (₹)"
          extra={{
            type: 'number',
            required: true,
            placeholder: 'Enter amount',
            slotProps: { inputLabel: { shrink: true }, htmlInput: { min: 0, step: 'any' } },
          }}
        />
        <TextField
          label="Balance Amount (₹)"
          size="small"
          fullWidth
          value={hasInputs ? formatInr(balance) : '₹0'}
          disabled
          helperText={balanceHelperText(hasOutstanding, balance)}
          sx={LABEL_SX}
          slotProps={{ inputLabel: { shrink: true } }}
        />
      </Box>
    </Box>
  );
}
