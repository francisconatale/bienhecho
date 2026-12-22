export const BUDGET_STYLE = {
  cornerRadiusMm: 2,
  cornerRadiusCss: "6px",
  zebraAlpha: 0.06,
  tableBorderAlpha: 0.14,
  tableBorderWidthMm: 0.25,
  headerDividerAlpha: 0.55,
  totalBoxHeightMm: 12,
} as const;

export function mixRgb(
  fg: [number, number, number],
  bg: [number, number, number],
  alpha: number
): [number, number, number] {
  return [
    Math.round(fg[0] * alpha + bg[0] * (1 - alpha)),
    Math.round(fg[1] * alpha + bg[1] * (1 - alpha)),
    Math.round(fg[2] * alpha + bg[2] * (1 - alpha)),
  ];
}

export const LAYOUT = {
  margin: 14,
  headerHeight: 26,
  continuationHeaderHeight: 14,
  footerHeight: 10,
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

export interface BudgetPage {
  pageNumber: number;
  tasks: LayoutItem[];
  materials: LayoutItem[];
  showTasksHeader: boolean;
  showMaterialsHeader: boolean;
  showTotal: boolean;
  showObservations: boolean;
}

/**
 * Estimates A4 pagination using the same LAYOUT constants as generateBudgetPDF
 * so the lightweight in-app viewer renders discrete pages with no iframe chrome.
 */
export function paginateBudgetItems(
  tasks: LayoutItem[],
  materials: LayoutItem[],
  options: {
    senderInfoLines: number;
    clientInfoLines: number;
    hasObservations: boolean;
    observationText?: string;
  }
): BudgetPage[] {
  const pageHeight = 297;
  const ptToMm = 25.4 / 72;
  const lh = 1.15;

  const continuationTop = LAYOUT.margin;
  const contentBottom = pageHeight - LAYOUT.footerHeight - LAYOUT.footerGap;
  const headHeight = 4 + LAYOUT.descriptionLabelFontSize * ptToMm * lh;
  const lineHeight = LAYOUT.itemDescFontSize * ptToMm * lh;
  const rowBasePadding = 4.4; // top 2.2 + bottom 2.2

  const estimateRowHeight = (desc: string) => {
    const charsPerLine = 42;
    const lines = Math.max(1, Math.ceil((desc || "").length / charsPerLine));
    return rowBasePadding + lines * lineHeight;
  };

  const infoLines = Math.max(options.senderInfoLines, options.clientInfoLines);
  const deParaHeight = LAYOUT.deParaLineGap * 2 + infoLines * LAYOUT.infoLineGap;
  let y =
    LAYOUT.headerHeight +
    LAYOUT.headerPadding +
    LAYOUT.sectionGap +
    deParaHeight +
    LAYOUT.tightSectionGap +
    LAYOUT.sectionGap +
    LAYOUT.itemRowGap;

  const pages: BudgetPage[] = [];
  const createPage = (): BudgetPage => ({
    pageNumber: pages.length + 1,
    tasks: [],
    materials: [],
    showTasksHeader: false,
    showMaterialsHeader: false,
    showTotal: false,
    showObservations: false,
  });

  let currentPage = createPage();
  pages.push(currentPage);

  const pushPage = () => {
    currentPage = createPage();
    pages.push(currentPage);
    y = continuationTop;
  };

  if (tasks.length > 0) {
    if (y + headHeight + estimateRowHeight(tasks[0].desc) > contentBottom) {
      pushPage();
    }
    currentPage.showTasksHeader = true;
    y += headHeight;

    for (const item of tasks) {
      const h = estimateRowHeight(item.desc);
      if (y + h > contentBottom && currentPage.tasks.length > 0) {
        pushPage();
      }
      currentPage.tasks.push(item);
      y += h;
    }
    y += LAYOUT.tightSectionGap;
  }

  if (materials.length > 0) {
    y += LAYOUT.sectionGap + LAYOUT.itemRowGap;
    if (y + headHeight + estimateRowHeight(materials[0].desc) > contentBottom) {
      pushPage();
    }
    currentPage.showMaterialsHeader = true;
    y += headHeight;

    for (const item of materials) {
      const h = estimateRowHeight(item.desc);
      if (y + h > contentBottom && currentPage.materials.length > 0) {
        pushPage();
      }
      currentPage.materials.push(item);
      y += h;
    }
    y += LAYOUT.tightSectionGap;
  }

  // Inline TOTAL block (13mm tall + 2mm gap)
  const totalBlockHeight = 15;
  if (y + totalBlockHeight > pageHeight - LAYOUT.footerHeight - 2) {
    pushPage();
  }
  currentPage.showTotal = true;
  y += totalBlockHeight + LAYOUT.sectionGap;

  if (options.hasObservations) {
    const obsLines = Math.max(
      1,
      Math.ceil((options.observationText?.length || 0) / 90)
    );
    const obsHeight = LAYOUT.sectionGap + LAYOUT.tightSectionGap + obsLines * 4;
    if (y + obsHeight > contentBottom) {
      pushPage();
    }
    currentPage.showObservations = true;
  }

  return pages;
}
