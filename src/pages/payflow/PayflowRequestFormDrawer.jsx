import { useEffect, useMemo, useRef, useState } from 'react';
import { useFieldArray, useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import CloseIcon from '@mui/icons-material/Close';
import { uploadFileToCloudinary } from '../../utils/cloudinaryUpload';
import { useAppDispatch } from '../../app/hooks';
import { showSnackbar } from '../../features/ui/uiSlice';
import {
  EMPTY_REQUEST_FORM,
  MAX_FILE_MB,
  buildRequestPayload,
  payflowRequestSchema,
} from './payflowRequestFormSchema';
import { ExtraMetadataGrid, RequestDetailsGrid } from './PayflowRequestFormGrids';
import PayflowAmountSection from './PayflowAmountSection';
import PayflowDescriptionField from './PayflowDescriptionField';
import { AttachmentsFieldSection, BillsFieldSection } from './PayflowBillsAttachmentsSection';
import PayflowQuickAddModal from './PayflowQuickAddModal';
import { usePayflowDrawerOptions } from './usePayflowDrawerOptions';
import { mapRequestToFormValues, mergeRequestUsers } from './payflowRequestEditMapper';
import { toMasterCode } from './payflowMasterLoader';

async function uploadAttachments(files) {
  const uploaded = [];
  for (const file of files) {
    const kind = file.type === 'application/pdf' ? 'document' : 'image';
    const { url, publicId } = await uploadFileToCloudinary(file, kind);
    uploaded.push({ url, publicId, name: file.name });
  }
  return uploaded;
}

export default function PayflowRequestFormDrawer({ open, initialRequest = null, submitting, onClose, onSubmit }) {
  const dispatch = useAppDispatch();
  const isEdit = Boolean(initialRequest?._id);
  const {
    options,
    codeMaps,
    users,
    vendorOptions,
    descriptionHistory,
    addVendorOption,
    addMasterOption,
    rememberDescription,
  } = usePayflowDrawerOptions(open);
  const selectableUsers = useMemo(() => mergeRequestUsers(users, initialRequest), [users, initialRequest]);
  const [vendorMatch, setVendorMatch] = useState(null);
  const [quickAdd, setQuickAdd] = useState(null);
  const [existingAttachments, setExistingAttachments] = useState([]);
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const fileInput = useRef(null);

  const form = useForm({ resolver: yupResolver(payflowRequestSchema), defaultValues: EMPTY_REQUEST_FORM });
  const { control, handleSubmit, reset, watch, setValue, formState: { dirtyFields } } = form;
  const { fields: billFields, append, remove } = useFieldArray({ control, name: 'bills' });

  const [totalOutstanding, amount, isNewVendor] = watch(['totalOutstanding', 'amount', 'isNewVendor']);

  useEffect(() => {
    if (!open) return;
    if (initialRequest) {
      reset(mapRequestToFormValues(initialRequest, { ...codeMaps, users }));
      setExistingAttachments(Array.isArray(initialRequest.attachments) ? initialRequest.attachments : []);
      setVendorMatch(initialRequest.vendor ? { name: initialRequest.vendor, accountNumber: initialRequest.vendorAccountNumber, ifscCode: initialRequest.vendorIfsc } : null);
    } else {
      reset(EMPTY_REQUEST_FORM);
      setExistingAttachments([]);
      setVendorMatch(null);
    }
    setFiles([]);
    setQuickAdd(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, initialRequest?._id, reset]);

  useEffect(() => {
    if (!open || !initialRequest) return;
    if (!dirtyFields.company && initialRequest.company) {
      const code = toMasterCode(initialRequest.company, codeMaps.companyCodes);
      if (code && code !== watch('company')) setValue('company', code);
    }
    if (!dirtyFields.branch && initialRequest.branch) {
      const code = toMasterCode(initialRequest.branch, codeMaps.branchCodes);
      if (code && code !== watch('branch')) setValue('branch', code);
    }
  }, [open, initialRequest, codeMaps, dirtyFields.company, dirtyFields.branch, setValue, watch]);

  const handleVendorInput = (text) => {
    setValue('vendor', text, { shouldValidate: false });
    const match = vendorOptions.find((v) => v.name.toLowerCase() === text.trim().toLowerCase());
    setVendorMatch(match || null);
    setValue('isNewVendor', !match && Boolean(text.trim()));
    setValue('vendorAccountNumber', match ? match.accountNumber : '');
    setValue('vendorIfsc', match ? match.ifscCode : '');
  };

  const handleQuickCreated = (resource, created) => {
    if (resource === 'vendors') {
      addVendorOption(created);
      setVendorMatch(created);
      setValue('vendor', created.name, { shouldValidate: true });
      setValue('isNewVendor', false);
      setValue('vendorAccountNumber', created.accountNumber || '', { shouldValidate: true });
      setValue('vendorIfsc', created.ifscCode || '', { shouldValidate: true });
      return;
    }
    const fieldKey = resource === 'categories' ? 'category' : 'subcategory';
    addMasterOption(fieldKey, created.name);
    setValue(fieldKey, created.name, { shouldValidate: true });
  };

  const addFiles = (e) => {
    const picked = Array.from(e.target.files || []);
    e.target.value = '';
    const tooBig = picked.find((f) => f.size > MAX_FILE_MB * 1024 * 1024);
    if (tooBig) return dispatch(showSnackbar({ message: `${tooBig.name} is larger than ${MAX_FILE_MB} MB`, severity: 'error' }));
    setFiles((prev) => [...prev, ...picked].slice(0, 20));
  };

  const submit = handleSubmit(async (values) => {
    setUploading(true);
    try {
      const uploaded = await uploadAttachments(files);
      const attachments = [...existingAttachments, ...uploaded];
      await onSubmit(buildRequestPayload(values, selectableUsers, attachments));
      rememberDescription(values.description);
    } catch (err) {
      dispatch(showSnackbar({ message: err.message || 'Failed to upload attachments', severity: 'error' }));
    } finally {
      setUploading(false);
    }
  });

  const busy = submitting || uploading;

  return (
    <>
      <Drawer anchor="right" open={open} onClose={busy ? undefined : onClose} PaperProps={{ sx: { width: { xs: '100vw', md: 760 }, maxWidth: '100vw', display: 'flex', flexDirection: 'column' } }}>
        <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontWeight: 700 }}>
          {isEdit ? `Edit Payment Request #${initialRequest.srNo}` : 'Submit Payment Request'}
          <IconButton onClick={onClose} size="small" aria-label="Close" disabled={busy} sx={{ color: 'error.light' }}>
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2.5} sx={{ pt: 0.5 }}>
            <RequestDetailsGrid
              control={control}
              options={options}
              users={selectableUsers}
              vendorOptions={vendorOptions}
              vendorMatch={vendorMatch}
              isNewVendor={isNewVendor}
              onVendorInput={handleVendorInput}
              onOpenQuickAdd={(resource, initialName) => setQuickAdd({ resource, initialName })}
            />
            <PayflowAmountSection control={control} totalOutstanding={totalOutstanding} amount={amount} />
            <PayflowDescriptionField control={control} history={descriptionHistory} />
            <ExtraMetadataGrid control={control} />
            <BillsFieldSection control={control} billFields={billFields} onAppend={append} onRemove={remove} />
            <AttachmentsFieldSection
              existingAttachments={existingAttachments}
              onRemoveExisting={(i) => setExistingAttachments((p) => p.filter((_, idx) => idx !== i))}
              files={files}
              fileInputRef={fileInput}
              onAddFiles={addFiles}
              onRemoveFile={(i) => setFiles((p) => p.filter((_, idx) => idx !== i))}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button variant="contained" color="error" disableElevation onClick={onClose} disabled={busy} sx={{ fontWeight: 600 }}>Cancel</Button>
          <Button variant="contained" disableElevation onClick={submit} disabled={busy} sx={{ fontWeight: 600 }}>
            {busy ? (uploading ? 'Uploading…' : isEdit ? 'Saving…' : 'Submitting…') : isEdit ? 'Save Changes' : 'Submit Request'}
          </Button>
        </DialogActions>
      </Drawer>

      <PayflowQuickAddModal
        resource={quickAdd?.resource || null}
        initialName={quickAdd?.initialName || ''}
        onClose={() => setQuickAdd(null)}
        onCreated={handleQuickCreated}
      />
    </>
  );
}
