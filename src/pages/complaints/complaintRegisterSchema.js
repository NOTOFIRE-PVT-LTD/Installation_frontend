import * as yup from 'yup';
import { CATEGORY_OPTIONS } from './complaintUtils';

export const MAX_PHOTOS = 10;
export const MAX_PHOTO_MB = 5;
export const MAX_VIDEO_MB = 25;
export const PHONE_RE = /^[0-9+\-\s()]{7,20}$/;

export const PRODUCT_OPTIONS = [
  { value: 'Fire Alarm Control Panel', label: 'Fire Alarm Control Panel' },
  { value: 'ASD', label: 'ASD' },
  { value: 'LHS', label: 'LHS' },
  { value: 'UV/IR', label: 'UV/IR' },
  { value: 'Probe Type Heat detector', label: 'Probe Type Heat detector' },
  { value: 'GSM Module', label: 'GSM Module' },
];

export const PUBLIC_PRIORITIES = [
  { value: 'Low', label: 'Low - Can be attended within 3 days' },
  { value: 'Medium', label: 'Medium - Normal response (48 hours)' },
  { value: 'High', label: 'High - Urgent / Production halting (24 hours)' },
  { value: 'Critical', label: 'Critical - Safety risk / Total outage (4 hours)' },
];

export const categorySelectOptions = CATEGORY_OPTIONS.map((c) => ({ value: c, label: c }));

const optionalText = (max) =>
  yup.string().trim().transform((value) => (value === '' ? null : value)).nullable().max(max, 'This value is too long');

export const registerSchema = yup.object({
  customerName: yup.string().trim().required('Your name is required').max(120, 'Name is too long'),
  designation: optionalText(120),
  division: optionalText(160),
  contactNumber: yup.string().trim().required('Phone number is required').matches(PHONE_RE, 'Enter a valid phone number'),
  whatsappNumber: yup
    .string()
    .trim()
    .required('WhatsApp number is required so you can receive ticket updates')
    .matches(PHONE_RE, 'Enter a valid WhatsApp number'),
  email: yup
    .string()
    .trim()
    .transform((value) => (value === '' ? null : value))
    .nullable()
    .email('Enter a valid email address'),
  siteName: optionalText(160),
  location: optionalText(250),
  product: yup.string().trim().required('Select product / equipment'),
  productSerialNumber: optionalText(100),
  category: yup.string().required('Select a complaint category'),
  priority: yup.string().required('Select urgency'),
  description: yup.string().trim().required('Please describe the issue').max(5000, 'Description is too long'),
});

export const defaultRegisterValues = {
  customerName: '',
  designation: '',
  division: '',
  contactNumber: '',
  whatsappNumber: '',
  email: '',
  siteName: '',
  location: '',
  product: '',
  productSerialNumber: '',
  category: 'Product Quality',
  priority: 'Medium',
  description: '',
};
