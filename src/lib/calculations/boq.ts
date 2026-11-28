import type { BOQItem, TaxConfig } from '@/types';

/** Round monetary values cleanly to 2 decimal places using integer paise arithmetic. */
export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateBOQItemTotal(item: Pick<BOQItem, 'quantity' | 'materialRate' | 'labourRate'>): number {
  const qty = Math.max(0, Number(item.quantity) || 0);
  const matPaise = Math.round((Number(item.materialRate) || 0) * 100);
  const labPaise = Math.round((Number(item.labourRate) || 0) * 100);
  return roundMoney(((matPaise + labPaise) * qty) / 100);
}

export interface BOQTotalsSummary {
  materialTotal: number;
  labourTotal: number;
  itemsSubtotal: number;
  transportation: number;
  miscellaneous: number;
  grossSubtotal: number;
  discountAmount: number;
  taxableAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalTax: number;
  grandTotal: number;
}

export function calculateBOQTotals(params: {
  items: BOQItem[];
  transportation: number;
  miscellaneous: number;
  discountType: 'fixed' | 'percent';
  discountValue: number;
  taxConfig: TaxConfig;
}): BOQTotalsSummary {
  let materialPaise = 0;
  let labourPaise = 0;

  for (const item of params.items) {
    const qty = Math.max(0, Number(item.quantity) || 0);
    materialPaise += Math.round((Number(item.materialRate) || 0) * 100 * qty);
    labourPaise += Math.round((Number(item.labourRate) || 0) * 100 * qty);
  }

  const itemsPaise = materialPaise + labourPaise;
  const transportPaise = Math.round(Math.max(0, Number(params.transportation) || 0) * 100);
  const miscPaise = Math.round(Math.max(0, Number(params.miscellaneous) || 0) * 100);
  const grossPaise = itemsPaise + transportPaise + miscPaise;

  let discountPaise = 0;
  if (params.discountType === 'percent') {
    const pct = Math.min(100, Math.max(0, Number(params.discountValue) || 0));
    discountPaise = Math.round((grossPaise * pct) / 100);
  } else {
    discountPaise = Math.min(grossPaise, Math.round(Math.max(0, Number(params.discountValue) || 0) * 100));
  }

  const taxablePaise = Math.max(0, grossPaise - discountPaise);
  const taxRate = params.taxConfig.mode === 'exempt' ? 0 : Math.max(0, Number(params.taxConfig.ratePercent) || 0);

  let cgstPaise = 0;
  let sgstPaise = 0;
  let igstPaise = 0;

  if (params.taxConfig.mode === 'cgst_sgst') {
    const halfRate = taxRate / 2;
    cgstPaise = Math.round((taxablePaise * halfRate) / 100);
    sgstPaise = Math.round((taxablePaise * halfRate) / 100);
  } else if (params.taxConfig.mode === 'igst') {
    igstPaise = Math.round((taxablePaise * taxRate) / 100);
  }

  const totalTaxPaise = cgstPaise + sgstPaise + igstPaise;
  const grandTotalPaise = taxablePaise + totalTaxPaise;

  return {
    materialTotal: roundMoney(materialPaise / 100),
    labourTotal: roundMoney(labourPaise / 100),
    itemsSubtotal: roundMoney(itemsPaise / 100),
    transportation: roundMoney(transportPaise / 100),
    miscellaneous: roundMoney(miscPaise / 100),
    grossSubtotal: roundMoney(grossPaise / 100),
    discountAmount: roundMoney(discountPaise / 100),
    taxableAmount: roundMoney(taxablePaise / 100),
    cgstAmount: roundMoney(cgstPaise / 100),
    sgstAmount: roundMoney(sgstPaise / 100),
    igstAmount: roundMoney(igstPaise / 100),
    totalTax: roundMoney(totalTaxPaise / 100),
    grandTotal: roundMoney(grandTotalPaise / 100),
  };
}
