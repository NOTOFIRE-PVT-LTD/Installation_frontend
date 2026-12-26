import { jsPDF } from 'jspdf';
import { loadCompanyLogo } from '../../utils/companyLogo';
import { PI_LAYOUT, safeFileName } from './proformaInvoicePdfLayout';
import {
  createPdfContext,
  drawCompanyHeader,
  drawItemsTable,
  drawPartyAndInfo,
  drawTitleRow,
} from './proformaInvoicePdfHeader';
import {
  drawAddressAndBank,
  drawPageNumbers,
  drawSignOffSection,
  drawTermsSection,
} from './proformaInvoicePdfFooter';

export async function downloadProformaInvoicePdf(pi) {
  if (!pi) return;
  const company = pi.company || {};
  const logo = await loadCompanyLogo(company.name);

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const ctx = createPdfContext(doc);

  let y = drawTitleRow(ctx, PI_LAYOUT.pageTop);
  y = drawCompanyHeader(ctx, company, logo, y);
  y = drawPartyAndInfo(ctx, pi, y);
  y = drawItemsTable(ctx, pi, y);
  y = drawTermsSection(ctx, pi.terms, y);
  y = drawAddressAndBank(ctx, pi, y);
  drawSignOffSection(ctx, pi, y);
  drawPageNumbers(ctx);

  doc.save(`${safeFileName(pi.piNumber || 'proforma-invoice-draft')}.pdf`);
}
