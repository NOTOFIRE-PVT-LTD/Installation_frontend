import { useState } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import InputAdornment from '@mui/material/InputAdornment';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import Link from '@mui/material/Link';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import ContentCopyIcon from '@mui/icons-material/ContentCopyOutlined';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { normalizeDriveLink, toSafeOpenUrl } from './checklistStorageLink';
import { PROJECT_OUTLINE_TEAL_BTN_SX } from './projectButtonStyles';

const LINK_HELPER = 'Paste Google Drive folder or file link so the team can open and manage checklists';

function CopyLinkButton({ url }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!url || !navigator?.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard blocked in non-HTTPS contexts; ignore silently.
    }
  };

  return (
    <Tooltip title={copied ? 'Copied!' : 'Copy link'}>
      <IconButton type="button" size="small" onClick={handleCopy} aria-label="Copy Drive link">
        {copied ? <CheckIcon fontSize="small" color="success" /> : <ContentCopyIcon fontSize="small" />}
      </IconButton>
    </Tooltip>
  );
}

function LegacyPdfCaption({ legacyPdf }) {
  if (!legacyPdf?.url) return null;
  return (
    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.75 }}>
      Previous uploaded PDF:{' '}
      <Link href={legacyPdf.url} target="_blank" rel="noopener noreferrer" underline="hover">
        Open Checklist.pdf
      </Link>
    </Typography>
  );
}

function DriveLinkActions({ safeUrl, readOnly, hasValue, onClear }) {
  return (
    <InputAdornment position="end">
      {safeUrl && <CopyLinkButton url={safeUrl} />}
      {!readOnly && hasValue && (
        <Tooltip title="Clear link">
          <IconButton type="button" size="small" onClick={onClear} aria-label="Clear Drive link">
            <CloseIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
    </InputAdornment>
  );
}

function OpenDriveButton({ safeUrl }) {
  if (!safeUrl) return null;
  return (
    <Button
      component="a"
      href={safeUrl}
      target="_blank"
      rel="noopener noreferrer"
      variant="outlined"
      size="small"
      startIcon={<OpenInNewIcon fontSize="small" />}
      sx={{ ...PROJECT_OUTLINE_TEAL_BTN_SX, flexShrink: 0, height: 40 }}
    >
      Open Drive
    </Button>
  );
}

function DriveLinkControl({ field, error, readOnly }) {
  const safeUrl = toSafeOpenUrl(field.value);
  const handleBlur = (event) => {
    const normalized = normalizeDriveLink(event.target.value);
    if (normalized !== field.value) field.onChange(normalized);
    field.onBlur();
  };
  const endAdornment = (
    <DriveLinkActions safeUrl={safeUrl} readOnly={readOnly} hasValue={Boolean(field.value)} onClear={() => field.onChange('')} />
  );

  return (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ sm: 'flex-start' }}>
      <TextField
        {...field}
        value={field.value ?? ''}
        onBlur={handleBlur}
        fullWidth
        size="small"
        disabled={readOnly}
        placeholder="https://drive.google.com/..."
        error={Boolean(error)}
        helperText={error?.message || LINK_HELPER}
        InputProps={{ endAdornment }}
      />
      <OpenDriveButton safeUrl={safeUrl} />
    </Stack>
  );
}

export default function ChecklistStorageLinkField({ readOnly = false, legacyPdf = null }) {
  const { control } = useFormContext();
  return (
    <Box>
      <Typography variant="body2" sx={{ mb: 1 }}>
        Checklist Storage (Drive Link)
      </Typography>
      <Controller
        name="checklistStorageLink"
        control={control}
        render={({ field, fieldState: { error } }) => (
          <DriveLinkControl field={field} error={error} readOnly={readOnly} />
        )}
      />
      <LegacyPdfCaption legacyPdf={legacyPdf} />
    </Box>
  );
}
