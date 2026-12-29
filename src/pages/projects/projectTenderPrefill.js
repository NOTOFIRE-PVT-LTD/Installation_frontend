/**
 * Resolve the Contractor value when selecting a Tender LOA on the Project form.
 * Never clears an already-entered contractor, and preserves manual user edits.
 */
export function resolveContractorFromTender({
  currentContractor,
  tenderContractor,
  lastTenderContractor = '',
}) {
  const current = String(currentContractor || '').trim();
  const fromTender = String(tenderContractor || '').trim();
  const prevAuto = String(lastTenderContractor || '').trim();

  if (!fromTender) {
    return { contractor: currentContractor || '', nextLastTenderContractor: prevAuto };
  }
  if (!current || (prevAuto && current === prevAuto)) {
    return { contractor: fromTender, nextLastTenderContractor: fromTender };
  }
  return { contractor: currentContractor, nextLastTenderContractor: prevAuto };
}
