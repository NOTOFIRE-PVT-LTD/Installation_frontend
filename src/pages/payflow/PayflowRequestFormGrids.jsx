import Box from '@mui/material/Box';
import {
  BANK_OPTIONS,
  CREDIT_DAYS_OPTIONS,
  ITEM_TYPE_OPTIONS,
  PAY_AGAINST_OPTIONS,
  PAYMENT_MODE_OPTIONS,
  PRIORITY_OPTIONS,
} from './payflowRequestConfig';
import { FormComboField, FormSelectField, FormTextField, VendorAutocompleteField } from './PayflowRequestFields';

const GRID_SX = { display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } };

export function RequestDetailsGrid({
  control,
  options,
  users,
  vendorOptions,
  vendorMatch,
  isNewVendor,
  onVendorInput,
  onOpenQuickAdd,
}) {
  const userOpts = users.map((u) => ({ value: u._id, label: u.name }));
  return (
    <Box sx={GRID_SX}>
      <VendorAutocompleteField
        control={control}
        vendorOptions={vendorOptions}
        onVendorInput={onVendorInput}
        onQuickAddVendor={(typed) => onOpenQuickAdd('vendors', typed)}
      />
      <FormTextField
        control={control}
        name="vendorAccountNumber"
        label={isNewVendor ? 'Account Number' : 'Account Number (Auto-filled)'}
        extra={{ placeholder: vendorMatch ? '' : 'Select vendor to view account number', disabled: !isNewVendor, required: isNewVendor }}
      />
      <FormTextField
        control={control}
        name="vendorIfsc"
        label={isNewVendor ? 'IFSC Code/ Swift Code' : 'IFSC Code/ Swift Code (Auto-filled)'}
        extra={{ placeholder: vendorMatch ? '' : 'Select vendor to view IFSC code', disabled: !isNewVendor, required: isNewVendor }}
      />
      <FormComboField control={control} name="company" label="Company" options={options.company} placeholder="Select Company" />
      <FormComboField control={control} name="branch" label="Company Branch" options={options.branch} placeholder="Select Branch" />
      <FormComboField
        control={control}
        name="category"
        label="Category"
        addLabel="Category"
        options={options.category}
        placeholder="Type to search categories..."
        onQuickAdd={(typed) => onOpenQuickAdd('categories', typed)}
      />
      <FormComboField
        control={control}
        name="subcategory"
        label="Sub-category"
        addLabel="Subcategory"
        options={options.subcategory}
        placeholder="Type to search sub-categories..."
        onQuickAdd={(typed) => onOpenQuickAdd('subcategories', typed)}
      />
      <FormSelectField control={control} name="itemType" label="Item Type" items={ITEM_TYPE_OPTIONS} required />
      <FormSelectField control={control} name="bankName" label="Bank Name" items={BANK_OPTIONS} required />
      <FormSelectField control={control} name="paymentMode" label="Payment Mode" items={PAYMENT_MODE_OPTIONS} required />
      <FormSelectField control={control} name="priority" label="Urgency Level" items={PRIORITY_OPTIONS} required />
      <FormSelectField control={control} name="payAgainst" label="Pay Against" items={PAY_AGAINST_OPTIONS} required />
      <FormSelectField
        control={control}
        name="creditDays"
        label="Credit Days"
        items={CREDIT_DAYS_OPTIONS}
        emptyLabel="Select credit days"
      />
      <FormSelectField control={control} name="priceCheckBy" label="Price Check Guaranteed By" items={userOpts} required emptyLabel="Select user" />
      <FormSelectField control={control} name="quantityCheckedBy" label="Quantity Checked By" items={userOpts} emptyLabel="Select user" />
      <FormSelectField control={control} name="qualityCheckedBy" label="Quality Checked By" items={userOpts} emptyLabel="Select user" />
      <FormSelectField control={control} name="purchaseOwner" label="Purchase Owner" items={userOpts} emptyLabel="Select user" />
    </Box>
  );
}

export function ExtraMetadataGrid({ control }) {
  return (
    <Box sx={GRID_SX}>
      <FormTextField control={control} name="department" label="Department" extra={{ placeholder: 'Enter department' }} />
      <FormTextField control={control} name="endUse" label="End Use" extra={{ placeholder: 'Enter end use' }} />
      <FormTextField control={control} name="lpr" label="LPR (Last Purchase Rate)" extra={{ placeholder: 'Enter last purchase rate' }} />
      <FormTextField control={control} name="ioa" label="IOA (Internal Order Accounting)" extra={{ placeholder: 'Enter internal order accounting' }} />
      <FormTextField control={control} name="cpp" label="CPP (Credit Payment Period)" extra={{ type: 'number', placeholder: 'Enter credit payment period (days)' }} />
    </Box>
  );
}
