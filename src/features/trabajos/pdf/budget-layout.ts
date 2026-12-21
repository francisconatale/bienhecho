export const LAYOUT = {
  margin: 14,
  headerHeight: 26,
  continuationHeaderHeight: 14,
  footerHeight: 24,
  footerGap: 4,
  senderNameFontSize: 18,
  tradeFontSize: 9,
  labelFontSize: 7,
  labelCharSpace: 1,
  invoiceIdFontSize: 12,
  dateFontSize: 9,
  deParaTitleFontSize: 7,
  deParaNameFontSize: 12,
  deParaInfoFontSize: 9,
  descriptionLabelFontSize: 8,
  itemDescFontSize: 10,
  itemQtyFontSize: 9,
  itemTotalFontSize: 10,
  observationsLabelFontSize: 7,
  observationsTextFontSize: 9,
  totalLabelFontSize: 8,
  totalAmountFontSize: 20,
  logoMaxHeight: 18,
  logoMaxWidth: 42,
  fallbackLogoSize: 14,
  separatorLineWidth: 0.2,
  cellLineWidth: 0.1,
  headerPadding: 6,
  sectionGap: 6,
  tightSectionGap: 4,
  itemRowGap: 2,
  infoLineGap: 4,
  deParaLineGap: 5,
} as const;

export interface LayoutItem {
  desc: string;
  qty: number;
  unitPrice: number;
  total: number;
}

export function buildTasksList(tasks: any[]): LayoutItem[] {
  return (tasks || []).map(t => ({
    desc: t.descripcion,
    qty: t.cantidad || 1,
    unitPrice: t.precio_unitario ?? (t.cantidad ? (t.precio || 0) / t.cantidad : t.precio || 0),
    total: t.precio || 0,
  }));
}

export function buildMaterialsList(materiales: any[]): LayoutItem[] {
  return (materiales || []).map(m => ({
    desc: m.nombre_material,
    qty: m.cantidad || 1,
    unitPrice: m.precio_unitario || 0,
    total: m.subtotal || 0,
  }));
}
