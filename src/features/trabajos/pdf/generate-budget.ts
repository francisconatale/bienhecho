import type { Client, Job, Task, Material } from "@/types";
import type { PDFParams } from "./types";
import { DEFAULT_PDF_PARAMS } from "./types";
import { derivePDFColors } from "./derivePDFColors";
import { createColorStrategy } from "./color-strategies";
import { LAYOUT, buildTasksList, buildMaterialsList } from "./budget-layout";

export interface PDFData {
  client: Client;
  job: Job;
  tasks: Task[];
  materiales: Material[];
  userProfile: {
    name: string;
    company?: string;
    address?: string;
    cuit?: string;
    matricula?: string;
    trade?: string;
    logo_url?: string;
    phone?: string;
  };
}

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

const LOGO_MAX_DIMENSION = 800;
const LOGO_JPEG_QUALITY = 0.85;

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

async function compressLogo(
  base64: string,
  format: string
): Promise<{ base64: string; format: string }> {
  try {
    const src = `data:image/${format.toLowerCase()};base64,${base64}`;
    const img = await loadImage(src);

    const { width, height } = img;
    if (width <= LOGO_MAX_DIMENSION && height <= LOGO_MAX_DIMENSION) {
      return { base64, format };
    }

    const ratio = Math.min(LOGO_MAX_DIMENSION / width, LOGO_MAX_DIMENSION / height);
    const newWidth = Math.round(width * ratio);
    const newHeight = Math.round(height * ratio);

    const canvas = document.createElement("canvas");
    canvas.width = newWidth;
    canvas.height = newHeight;
    const ctx = canvas.getContext("2d")!;

    const isPng = format.toUpperCase() === "PNG";
    if (!isPng) {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, newWidth, newHeight);
    }
    ctx.drawImage(img, 0, 0, newWidth, newHeight);

    if (isPng) {
      const compressed = canvas.toDataURL("image/png");
      const compressedBase64 = compressed.split(",")[1];
      return { base64: compressedBase64, format: "PNG" };
    }

    const compressed = canvas.toDataURL("image/jpeg", LOGO_JPEG_QUALITY);
    const compressedBase64 = compressed.split(",")[1];
    return { base64: compressedBase64, format: "JPEG" };
  } catch {
    return { base64, format };
  }
}

let cachedFontsPromise: Promise<{ regular: string; bold: string; italic: string }> | null = null;
const cachedLogoMap = new Map<string, { base64: string; format: string }>();

function loadFonts(): Promise<{ regular: string; bold: string; italic: string }> {
  if (!cachedFontsPromise) {
    cachedFontsPromise = Promise.all([
      fetch("/fonts/Inter-Regular.ttf")
        .then((r) => r.arrayBuffer())
        .then(arrayBufferToBase64),
      fetch("/fonts/Inter-Bold.ttf")
        .then((r) => r.arrayBuffer())
        .then(arrayBufferToBase64),
      fetch("/fonts/Inter-Italic.ttf")
        .then((r) => r.arrayBuffer())
        .then(arrayBufferToBase64),
    ])
      .then(([regular, bold, italic]) => ({ regular, bold, italic }))
      .catch((err) => {
        cachedFontsPromise = null;
        throw err;
      });
  }
  return cachedFontsPromise;
}

async function createDocWithInter(): Promise<InstanceType<Awaited<typeof import("jspdf")>["default"]>> {
  const [{ default: jsPDF }, { regular, bold, italic }] = await Promise.all([
    import("jspdf"),
    loadFonts(),
  ]);

  const doc = new jsPDF();

  doc.addFileToVFS("Inter-Regular.ttf", regular);
  doc.addFileToVFS("Inter-Bold.ttf", bold);
  doc.addFileToVFS("Inter-Italic.ttf", italic);

  doc.addFont("Inter-Regular.ttf", "Inter", "normal");
  doc.addFont("Inter-Bold.ttf", "Inter", "bold");
  doc.addFont("Inter-Italic.ttf", "Inter", "italic");

  return doc;
}

export async function generateBudgetPDF(
  {
    client,
    job,
    tasks,
    materiales,
    userProfile,
  }: PDFData,
  params?: PDFParams,
  options?: { openInNewTab?: boolean }
): Promise<{ file: File; fileName: string }> {
  const [{ default: jsPDF }, autoTable] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);

  const doc = await createDocWithInter();
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const { margin, headerHeight, footerHeight, footerGap } = LAYOUT;
  const continuationTop = margin;
  const tableBottomMargin = footerHeight + footerGap;
  const contentBottomLimit = pageHeight - tableBottomMargin;

  const effectiveParams = params ?? DEFAULT_PDF_PARAMS;
  const colors = derivePDFColors(effectiveParams.primaryColor);
  const { onPrimary, onSurface, onSurfaceVariant, outlineVariant } = colors;
  const zebraFill: [number, number, number] = [
    Math.round(colors.primary[0] * 0.06 + 255 * 0.94),
    Math.round(colors.primary[1] * 0.06 + 255 * 0.94),
    Math.round(colors.primary[2] * 0.06 + 255 * 0.94),
  ];
  const tableBorderColor: [number, number, number] = [
    Math.round(colors.primary[0] * 0.14 + 255 * 0.86),
    Math.round(colors.primary[1] * 0.14 + 255 * 0.86),
    Math.round(colors.primary[2] * 0.14 + 255 * 0.86),
  ];
  const strategy = createColorStrategy(effectiveParams.primaryColor, effectiveParams.secondaryColor);
  
  let currentY = 0;
  
  // Helper to add a new page if needed (respects continuation header and footer band)
  const checkPageBreak = (neededHeight: number) => {
    if (currentY + neededHeight > contentBottomLimit) {
      doc.addPage();
      currentY = continuationTop;
    }
  };

  // Load logo (cached per URL for fast preview regeneration)
  let logoBase64 = null;
  let logoFormat = null;
  if (userProfile.logo_url) {
    const cached = cachedLogoMap.get(userProfile.logo_url);
    if (cached) {
      logoBase64 = cached.base64;
      logoFormat = cached.format;
    } else {
      try {
        const response = await fetch(userProfile.logo_url);
        if (response.ok) {
          const buffer = await response.arrayBuffer();
          const rawBase64 = arrayBufferToBase64(buffer);
          let rawFormat = "PNG";
          const urlLower = userProfile.logo_url.toLowerCase();
          if (urlLower.includes(".jpg") || urlLower.includes(".jpeg") || urlLower.includes(".webp")) {
            rawFormat = "JPEG";
          }
          const compressed = await compressLogo(rawBase64, rawFormat);
          logoBase64 = compressed.base64;
          logoFormat = compressed.format;
          cachedLogoMap.set(userProfile.logo_url, compressed);
        }
      } catch (error) {
        console.error("Failed to load logo", error);
      }
    }
  }

  const senderName = userProfile.company || userProfile.name || "Sin nombre";
  const invoiceId = job.id ? job.id.substring(0, 6).toUpperCase() : "000000";
  const dateStr = new Date().toLocaleDateString("es-AR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });

  // Header: se dibuja en cada página del documento
  const drawHeader = () => {
    strategy.applyHeaderBackground(doc, 0, 0, pageWidth, headerHeight);

    // Logo in the header (centered, size adjustable)
    if (logoBase64 && logoFormat) {
      try {
        const props = doc.getImageProperties(logoBase64);
        const scale = effectiveParams.logoScale;
        const maxHeight = LAYOUT.logoMaxHeight * scale;
        const maxWidth = LAYOUT.logoMaxWidth * scale;
        const ratio = Math.min(maxWidth / props.width, maxHeight / props.height);
        const finalWidth = props.width * ratio;
        const finalHeight = props.height * ratio;

        const logoX = (pageWidth - finalWidth) / 2;
        const logoY = (headerHeight - finalHeight) / 2;

        doc.addImage(logoBase64, logoFormat, logoX, logoY, finalWidth, finalHeight);
      } catch (e) {
        const logoSize = LAYOUT.fallbackLogoSize * effectiveParams.logoScale;
        doc.addImage(logoBase64, logoFormat, (pageWidth - logoSize) / 2, (headerHeight - logoSize) / 2, logoSize, logoSize);
      }
    }

    doc.setTextColor(...onPrimary);

    // Sender info (Left)
    doc.setFont("Inter", "bold");
    doc.setFontSize(LAYOUT.senderNameFontSize);
    doc.text(senderName, margin, 15);

    if (userProfile.trade) {
      doc.setFont("Inter", "normal");
      doc.setFontSize(LAYOUT.tradeFontSize);
      doc.setTextColor(230, 245, 235);
      doc.text(userProfile.trade, margin, 21);
    }

    // Invoice info (Right)
    doc.setFont("Inter", "bold");
    doc.setFontSize(LAYOUT.labelFontSize);
    doc.setTextColor(230, 245, 235);
    doc.text("PRESUPUESTO", pageWidth - margin, 10, { align: "right", charSpace: LAYOUT.labelCharSpace });

    doc.setTextColor(...onPrimary);
    doc.setFontSize(LAYOUT.invoiceIdFontSize);
    doc.text(`#${invoiceId}`, pageWidth - margin, 16, { align: "right" });

    doc.setFont("Inter", "normal");
    doc.setFontSize(LAYOUT.dateFontSize);
    doc.setTextColor(230, 245, 235);
    doc.text(dateStr, pageWidth - margin, 22, { align: "right" });
  };

  currentY = headerHeight + LAYOUT.headerPadding;
  
  // Separator
  const drawSeparator = (yPos: number) => {
    doc.setDrawColor(...outlineVariant);
    doc.setLineWidth(LAYOUT.separatorLineWidth);
    doc.line(margin, yPos, pageWidth - margin, yPos);
  };
  
  currentY += LAYOUT.sectionGap;
  
  // Client & Sender blocks (De / Para) inside a subtle tinted surface card
  const colWidth = (pageWidth - margin * 2) / 2;
  const cardPadX = 4;
  const cardPadY = 4;
  const cardTopY = currentY - 1;
  const senderLines = [
    userProfile.address,
    userProfile.phone,
    userProfile.cuit ? `CUIT: ${userProfile.cuit}` : null,
    userProfile.matricula ? `Matrícula: ${userProfile.matricula}` : null,
  ].filter(Boolean) as string[];
  const clientLines = [client.direccion, client.telefono].filter(Boolean) as string[];
  const maxInfoLines = Math.max(senderLines.length, clientLines.length);
  const cardHeight =
    cardPadY * 2 +
    LAYOUT.deParaLineGap +
    LAYOUT.deParaLineGap +
    maxInfoLines * LAYOUT.infoLineGap;

  doc.setFillColor(...zebraFill);
  doc.roundedRect(margin, cardTopY, pageWidth - margin * 2, cardHeight, 2, 2, "F");

  // DE column
  const deX = margin + cardPadX;
  const deTitleY = cardTopY + cardPadY + 2;
  doc.setFont("Inter", "bold");
  doc.setFontSize(LAYOUT.deParaTitleFontSize);
  doc.setTextColor(...onSurfaceVariant);
  doc.text("DE", deX, deTitleY, { charSpace: LAYOUT.labelCharSpace });

  const deNameY = deTitleY + LAYOUT.deParaLineGap;
  doc.setFontSize(LAYOUT.deParaNameFontSize);
  doc.setTextColor(...onSurface);
  doc.text(senderName, deX, deNameY);

  doc.setFont("Inter", "normal");
  doc.setFontSize(LAYOUT.deParaInfoFontSize);
  doc.setTextColor(...onSurfaceVariant);
  let senderInfoY = deNameY + LAYOUT.deParaLineGap;
  for (const line of senderLines) {
    doc.text(line, deX, senderInfoY);
    senderInfoY += LAYOUT.infoLineGap;
  }

  // PARA column
  const paraX = margin + colWidth + cardPadX;
  doc.setFont("Inter", "bold");
  doc.setFontSize(LAYOUT.deParaTitleFontSize);
  doc.setTextColor(...onSurfaceVariant);
  doc.text("PARA", paraX, deTitleY, { charSpace: LAYOUT.labelCharSpace });

  doc.setFontSize(LAYOUT.deParaNameFontSize);
  doc.setTextColor(...onSurface);
  doc.text(client.nombre || "Cliente sin nombre", paraX, deNameY);

  doc.setFont("Inter", "normal");
  doc.setFontSize(LAYOUT.deParaInfoFontSize);
  doc.setTextColor(...onSurfaceVariant);
  let clientInfoY = deNameY + LAYOUT.deParaLineGap;
  for (const line of clientLines) {
    doc.text(line, paraX, clientInfoY);
    clientInfoY += LAYOUT.infoLineGap;
  }

  currentY = cardTopY + cardHeight + LAYOUT.sectionGap + 2;
  
  // Items (Trabajos)
  checkPageBreak(25);
  currentY += LAYOUT.itemRowGap;
  
  const tasksItems = buildTasksList(tasks);
  const materialsItems = buildMaterialsList(materiales);
  
  autoTable.default(doc, {
    startY: currentY,
    margin: { left: margin, right: margin, top: continuationTop, bottom: tableBottomMargin },
    showHead: 'firstPage',
    head: [[
      { content: "TRABAJOS", styles: { halign: "left" } },
      { content: "CANTIDAD", styles: { halign: "right" } },
      { content: "PRECIO UNITARIO", styles: { halign: "right" } },
      { content: "TOTAL", styles: { halign: "right" } }
    ]],
    body: tasksItems.map(item => [
      item.desc,
      `${item.qty} un.`,
      `$${item.unitPrice.toLocaleString("es-AR")}`,
      `$${item.total.toLocaleString("es-AR")}`
    ]),
    theme: "plain",
    styles: {
      cellPadding: { top: 2.2, bottom: 2.2, left: 2.5, right: 2.5 },
      font: "Inter",
    },
    alternateRowStyles: {
      fillColor: zebraFill,
    },
    headStyles: {
      fillColor: colors.primary,
      textColor: onPrimary,
      fontSize: LAYOUT.descriptionLabelFontSize,
      fontStyle: "bold",
      cellPadding: { top: 2.5, bottom: 2.5, left: 2.5, right: 2.5 },
    },
    columnStyles: {
      0: { cellWidth: colWidth * 1.1, halign: "left", textColor: onSurface, fontSize: LAYOUT.itemDescFontSize, fontStyle: "normal" },
      1: { halign: "right", textColor: onSurfaceVariant, fontSize: LAYOUT.itemQtyFontSize },
      2: { halign: "right", textColor: onSurfaceVariant, fontSize: LAYOUT.itemQtyFontSize },
      3: { halign: "right", textColor: onSurface, fontStyle: "bold", fontSize: LAYOUT.itemTotalFontSize }
    },
    didDrawCell: (data) => {
      if (data.cell.section === "head" && data.column.index < 3) {
        doc.setDrawColor(...onPrimary);
        doc.setLineWidth(0.3);
        const x = data.cell.x + data.cell.width;
        doc.line(x, data.cell.y, x, data.cell.y + data.cell.height);
      } else if (data.cell.section === "body") {
        doc.setDrawColor(...tableBorderColor);
        doc.setLineWidth(0.15);
        const { x, y, width, height } = data.cell;
        if (data.column.index === 0) {
          doc.line(x, y, x, y + height);
        }
        if (data.column.index === 3) {
          doc.line(x + width, y, x + width, y + height);
        }
        if (data.row.index === tasksItems.length - 1) {
          doc.line(x, y + height, x + width, y + height);
        }
      }
    }
  });

  currentY = (doc as any).lastAutoTable.finalY + LAYOUT.tightSectionGap;
  
    // Materiales (if any)
  if (materialsItems.length > 0) {
    currentY += LAYOUT.sectionGap;
    
    checkPageBreak(20);
    currentY += LAYOUT.itemRowGap;
    
    autoTable.default(doc, {
      startY: currentY,
      margin: { left: margin, right: margin, top: continuationTop, bottom: tableBottomMargin },
      showHead: 'firstPage',
      head: [[
        { content: "MATERIALES", styles: { halign: "left" } },
        { content: "CANTIDAD", styles: { halign: "right" } },
        { content: "PRECIO UNITARIO", styles: { halign: "right" } },
        { content: "TOTAL", styles: { halign: "right" } }
      ]],
      body: materialsItems.map(item => [
        item.desc,
        `${item.qty} un.`,
        `$${item.unitPrice.toLocaleString("es-AR")}`,
        `$${item.total.toLocaleString("es-AR")}`
      ]),
      theme: "plain",
      styles: {
        cellPadding: { top: 2.2, bottom: 2.2, left: 2.5, right: 2.5 },
        font: "Inter",
      },
      alternateRowStyles: {
        fillColor: zebraFill,
      },
      headStyles: {
        fillColor: colors.primary,
        textColor: onPrimary,
        fontSize: LAYOUT.descriptionLabelFontSize,
        fontStyle: "bold",
        cellPadding: { top: 2.5, bottom: 2.5, left: 2.5, right: 2.5 },
      },
      columnStyles: {
        0: { cellWidth: colWidth * 1.1, halign: "left", textColor: onSurface, fontSize: LAYOUT.itemDescFontSize, fontStyle: "normal" },
        1: { halign: "right", textColor: onSurfaceVariant, fontSize: LAYOUT.itemQtyFontSize },
        2: { halign: "right", textColor: onSurfaceVariant, fontSize: LAYOUT.itemQtyFontSize },
        3: { halign: "right", textColor: onSurface, fontStyle: "bold", fontSize: LAYOUT.itemTotalFontSize }
      },
      didDrawCell: (data) => {
        if (data.cell.section === "head" && data.column.index < 3) {
          doc.setDrawColor(...onPrimary);
          doc.setLineWidth(0.3);
          const x = data.cell.x + data.cell.width;
          doc.line(x, data.cell.y, x, data.cell.y + data.cell.height);
        } else if (data.cell.section === "body") {
          doc.setDrawColor(...tableBorderColor);
          doc.setLineWidth(0.15);
          const { x, y, width, height } = data.cell;
          if (data.column.index === 0) {
            doc.line(x, y, x, y + height);
          }
          if (data.column.index === 3) {
            doc.line(x + width, y, x + width, y + height);
          }
          if (data.row.index === materialsItems.length - 1) {
            doc.line(x, y + height, x + width, y + height);
          }
        }
      }
    });
    
    currentY = (doc as any).lastAutoTable.finalY + LAYOUT.tightSectionGap;
  }
  
  // TOTAL row integrated flush at the bottom of the last table
  const finalTotal = [...tasksItems, ...materialsItems].reduce((acc, i) => acc + i.total, 0);
  const totalBoxHeight = 12;
  const lastTableY = (doc as any).lastAutoTable.finalY as number;
  currentY = lastTableY;

  if (currentY + totalBoxHeight > pageHeight - footerHeight - 2) {
    doc.addPage();
    currentY = continuationTop;
  }

  strategy.applyFooterBackground(doc, margin, currentY, pageWidth - margin * 2, totalBoxHeight);

  doc.setFont("Inter", "bold");
  doc.setFontSize(LAYOUT.totalLabelFontSize);
  doc.setTextColor(...onPrimary);
  doc.text("TOTAL", margin + 3, currentY + 7.5, { charSpace: LAYOUT.labelCharSpace });

  doc.setFontSize(LAYOUT.totalAmountFontSize - 6);
  doc.setTextColor(...onPrimary);
  doc.text(
    `$${finalTotal.toLocaleString("es-AR")}`,
    pageWidth - margin - 3,
    currentY + 8,
    { align: "right" }
  );

  currentY += totalBoxHeight + LAYOUT.sectionGap;

  // Observations (after totals so the sum stays attached to the line items)
  if (job.descripcion) {
    checkPageBreak(18);
    drawSeparator(currentY);
    currentY += LAYOUT.sectionGap;

    doc.setFont("Inter", "bold");
    doc.setFontSize(LAYOUT.observationsLabelFontSize);
    doc.setTextColor(...onSurfaceVariant);
    doc.text("OBSERVACIONES", margin, currentY, { charSpace: LAYOUT.labelCharSpace });
    currentY += LAYOUT.tightSectionGap;

    doc.setFont("Inter", "normal");
    doc.setFontSize(LAYOUT.observationsTextFontSize);
    doc.setTextColor(...onSurfaceVariant);
    const obsLines = doc.splitTextToSize(job.descripcion, pageWidth - margin * 2);
    doc.text(obsLines, margin, currentY);
    currentY += obsLines.length * 4;
  }

  const totalPages = doc.getNumberOfPages();

  const drawFooterBand = (page: number) => {
    const finalFooterY = pageHeight - footerHeight;

    strategy.applyFooterBackground(doc, 0, finalFooterY, pageWidth, footerHeight);

    doc.setFont("Inter", "normal");
    doc.setFontSize(8);
    doc.setTextColor(...onPrimary);
    doc.text("bien-hecho.com", margin, finalFooterY + 6.5);

    if (totalPages > 1) {
      doc.text(`Pág. ${page} de ${totalPages}`, pageWidth - margin, finalFooterY + 6.5, {
        align: "right",
      });
    }
  };

  // Full header on page 1 only; thin footer band on every page
  for (let page = 1; page <= totalPages; page++) {
    doc.setPage(page);
    if (page === 1) {
      drawHeader();
    }
    drawFooterBand(page);
  }
  
  // Asignar el nombre del archivo para que al descargar desde el visor tenga el nombre correcto
  const clientNameStr = client.nombre ? client.nombre.replace(/\s+/g, "_") : "Cliente";
  const fileName = `Presupuesto_${clientNameStr}_${invoiceId}.pdf`;
  
  doc.setProperties({
    title: fileName,
    subject: `Presupuesto para ${client.nombre}`,
    creator: "Bien Hecho"
  });
  
  if (options?.openInNewTab !== false) {
    const pdfBlobUrl = doc.output("bloburl");
    window.open(pdfBlobUrl.toString(), "_blank");
  }

  const blob = doc.output("blob");
  const file = new File([blob], fileName, { type: "application/pdf" });
  return { file, fileName };
}
