import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { useFormContext } from 'react-hook-form';
import DocumentDropzone from '../../components/common/FileUpload/DocumentDropzone';
import MultiVideoDropzone from '../../components/common/FileUpload/MultiVideoDropzone';
import ChecklistStorageLinkField from './ChecklistStorageLinkField';
import { toSafeOpenUrl } from './checklistStorageLink';

const SECTION_HEADING_SX = {
  fontWeight: 700,
  fontSize: '0.75rem',
  mb: 1,
  color: 'text.secondary',
  textTransform: 'uppercase',
  letterSpacing: '0.04em',
};

function AdminDocumentFields({
  readOnly,
  commissioningVideos,
  onCommissioningVideosChange,
  installationInvoiceDoc,
  onInstallationInvoiceDocChange,
  supplyInvoiceDoc,
  onSupplyInvoiceDocChange,
  installationPoDoc,
  onInstallationPoDocChange,
}) {
  const noop = () => {};
  return (
    <>
      <Grid item xs={12} sm={6}>
        <MultiVideoDropzone value={commissioningVideos} onChange={readOnly ? noop : onCommissioningVideosChange} label="Commissioning Videos" />
      </Grid>
      <Grid item xs={12} sm={6}>
        <DocumentDropzone value={installationInvoiceDoc} onChange={readOnly ? noop : onInstallationInvoiceDocChange} label="Installation Invoice" />
      </Grid>
      <Grid item xs={12} sm={6}>
        <DocumentDropzone value={supplyInvoiceDoc} onChange={readOnly ? noop : onSupplyInvoiceDocChange} label="Supply Invoice" />
      </Grid>
      <Grid item xs={12} sm={6}>
        <DocumentDropzone value={installationPoDoc} onChange={readOnly ? noop : onInstallationPoDocChange} label="Installation PO" />
      </Grid>
    </>
  );
}

export default function ProjectDocumentsSection({ isAdmin, readOnly, legacyChecklistPdf, ...docProps }) {
  const { watch } = useFormContext();
  const driveLink = watch('checklistStorageLink');
  const hasChecklistLink = Boolean(toSafeOpenUrl(driveLink) || legacyChecklistPdf?.url);

  if (!isAdmin && !hasChecklistLink) return null;

  return (
    <>
      <Divider sx={{ my: 1.75 }} />
      <Typography sx={SECTION_HEADING_SX}>Documents</Typography>
      <Grid container spacing={1.25}>
        <Grid item xs={12} sm={6}>
          <ChecklistStorageLinkField readOnly={readOnly} legacyPdf={legacyChecklistPdf} />
        </Grid>
        {isAdmin && <AdminDocumentFields readOnly={readOnly} {...docProps} />}
      </Grid>
    </>
  );
}
