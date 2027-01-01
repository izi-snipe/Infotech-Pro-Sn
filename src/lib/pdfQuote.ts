import jsPDF from 'jspdf';
import type { AppLang } from './i18n';

export interface QuotePdfLineItem {
  name: string;
  description?: string;
  unit?: string;
  quantity: number;
  unitPrice: number;
}

export interface QuotePdfInput {
  referenceCode?: string;
  lang?: AppLang;
  issuedAt?: Date;
  clientName?: string;
  clientEmail?: string;
  clientPhone?: string;
  companyName?: string;
  budgetLabel?: string;
  notes?: string;
  items: QuotePdfLineItem[];
  totalAmount?: number;
  mode?: 'estimate' | 'quote';
}

function formatFcfa(amount: number): string {
  // Use plain spaces so jsPDF built-in Helvetica renders thousands separators cleanly
  return `${Math.round(amount)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} FCFA`;
}

function safeText(value: string | undefined, max = 300): string {
  return (value || '')
    .replace(/[\r\n\t]+/g, ' ')
    .trim()
    .slice(0, max);
}

export function downloadQuotePdf(input: QuotePdfInput): void {
  const lang: AppLang = input.lang === 'en' ? 'en' : 'fr';
  const isEn = lang === 'en';
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 16;
  const contentW = pageW - margin * 2;

  const ref =
    safeText(input.referenceCode, 40) ||
    `EST-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`;
  const dateObj = input.issuedAt || new Date();
  const dateStr = dateObj.toLocaleDateString(isEn ? 'en-GB' : 'fr-FR', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });

  // Top oceanic navy header band
  doc.setFillColor(10, 22, 48);
  doc.rect(0, 0, pageW, 44, 'F');
  doc.setFillColor(56, 189, 248);
  doc.rect(0, 44, pageW, 1.5, 'F');

  // Brand block
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('INFOTECH PRO SN', margin, 19);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(186, 230, 253);
  doc.text(
    isEn
      ? 'Starlink · CCTV · Networks · IPBX · Web & ERP'
      : 'Starlink · Videosurveillance · Reseaux · IPBX · Web & ERP',
    margin,
    26.5
  );
  doc.setTextColor(203, 213, 225);
  doc.text('Saly Portudal / Mbour, Senegal  |  +221 76 695 27 67', margin, 33);
  doc.text('infotechprosn@gmail.com  |  infotechpro.sn', margin, 38);

  // Document type label right
  const docTitle =
    input.mode === 'quote'
      ? isEn
        ? 'QUOTATION'
        : 'DEVIS'
      : isEn
        ? 'ESTIMATE'
        : 'ESTIMATION';
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text(docTitle, pageW - margin, 19, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9.5);
  doc.setTextColor(186, 230, 253);
  doc.text(`${isEn ? 'Ref' : 'Ref.'} : ${ref}`, pageW - margin, 26.5, { align: 'right' });
  doc.setTextColor(226, 232, 240);
  doc.text(`${isEn ? 'Date' : 'Date'} : ${dateStr}`, pageW - margin, 33, { align: 'right' });
  doc.text(
    isEn ? 'Validity: 30 days' : 'Validite : 30 jours',
    pageW - margin,
    38,
    { align: 'right' }
  );

  let y = 56;

  // Client summary card (if any client info is provided)
  const hasClientInfo = Boolean(
    input.clientName || input.companyName || input.clientEmail || input.clientPhone
  );
  if (hasClientInfo) {
    doc.setFillColor(248, 250, 252);
    doc.setDrawColor(226, 232, 240);
    doc.roundedRect(margin, y, contentW, 28, 3, 3, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(2, 132, 199);
    doc.text(isEn ? 'CLIENT DETAILS' : 'CLIENT', margin + 5, y + 7);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(15, 23, 42);
    doc.text(
      safeText(input.clientName, 100) || (isEn ? 'Valued Client' : 'Client'),
      margin + 5,
      y + 14
    );

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    const leftMeta = [
      input.companyName ? `${isEn ? 'Company' : 'Entreprise'} : ${safeText(input.companyName, 80)}` : '',
      input.clientPhone ? `${isEn ? 'Tel' : 'Tel.'} : ${safeText(input.clientPhone, 40)}` : '',
    ]
      .filter(Boolean)
      .join('   |   ');
    doc.text(leftMeta || (input.clientEmail ? safeText(input.clientEmail, 100) : ''), margin + 5, y + 21);

    if (leftMeta && input.clientEmail) {
      doc.text(safeText(input.clientEmail, 100), pageW - margin - 5, y + 21, { align: 'right' });
    }
    if (input.budgetLabel) {
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(15, 23, 42);
      doc.text(
        `${isEn ? 'Target budget' : 'Budget indique'} : ${safeText(input.budgetLabel, 40)}`,
        pageW - margin - 5,
        y + 14,
        { align: 'right' }
      );
    }

    y += 36;
  } else {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(71, 85, 105);
    doc.text(
      isEn
        ? 'Indicative project estimate generated via infotechpro.sn.'
        : 'Estimation indicative generee via le simulateur infotechpro.sn.',
      margin,
      y + 4
    );
    y += 12;
  }

  // Table header
  doc.setFillColor(15, 23, 42);
  doc.rect(margin, y, contentW, 9.5, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text(isEn ? 'SERVICE / DESCRIPTION' : 'PRESTATION / DESCRIPTION', margin + 4, y + 6.2);
  doc.text(isEn ? 'QTY' : 'QTE', margin + contentW - 68, y + 6.2, { align: 'right' });
  doc.text(isEn ? 'UNIT PRICE' : 'PRIX UNIT.', margin + contentW - 35, y + 6.2, { align: 'right' });
  doc.text(isEn ? 'LINE TOTAL' : 'TOTAL HT', margin + contentW - 4, y + 6.2, { align: 'right' });
  y += 9.5;

  let computedTotal = 0;

  input.items.forEach((item, index) => {
    const qty = Math.max(1, Number(item.quantity) || 1);
    const unitPrice = Math.max(0, Number(item.unitPrice) || 0);
    const lineTotal = qty * unitPrice;
    computedTotal += lineTotal;

    const descLines = item.description
      ? doc.splitTextToSize(safeText(item.description, 260), contentW - 86)
      : [];
    const rowH = Math.max(14, 10 + descLines.length * 4.2);

    if (y + rowH > pageH - 46) {
      doc.addPage();
      y = 20;
    }

    if (index % 2 === 1) {
      doc.setFillColor(248, 250, 252);
      doc.rect(margin, y, contentW, rowH, 'F');
    }

    doc.setDrawColor(226, 232, 240);
    doc.line(margin, y + rowH, margin + contentW, y + rowH);

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(9.5);
    doc.setTextColor(15, 23, 42);
    doc.text(safeText(item.name, 90), margin + 4, y + 5.8);

    if (descLines.length > 0) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8.2);
      doc.setTextColor(100, 116, 139);
      doc.text(descLines, margin + 4, y + 10.2);
    }

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(30, 41, 59);
    const qtyLabel = item.unit ? `${qty} ${safeText(item.unit, 16)}` : `${qty}`;
    doc.text(qtyLabel, margin + contentW - 68, y + 6, { align: 'right' });
    doc.text(unitPrice > 0 ? formatFcfa(unitPrice) : '-', margin + contentW - 35, y + 6, {
      align: 'right',
    });

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(15, 23, 42);
    doc.text(unitPrice > 0 ? formatFcfa(lineTotal) : (isEn ? 'On quote' : 'Sur devis'), margin + contentW - 4, y + 6, {
      align: 'right',
    });

    y += rowH;
  });

  const finalTotal =
    typeof input.totalAmount === 'number' && input.totalAmount >= 0
      ? input.totalAmount
      : computedTotal;

  // Total summary box
  y += 6;
  const totalBoxW = 78;
  const totalBoxX = margin + contentW - totalBoxW;
  doc.setFillColor(10, 22, 48);
  doc.roundedRect(totalBoxX, y, totalBoxW, 18, 2.5, 2.5, 'F');
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(186, 230, 253);
  doc.text(
    isEn ? 'INDICATIVE TOTAL' : 'TOTAL INDICATIF HT',
    totalBoxX + 5,
    y + 7
  );
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13.5);
  doc.setTextColor(255, 255, 255);
  doc.text(
    finalTotal > 0 ? formatFcfa(finalTotal) : isEn ? 'Upon assessment' : 'Sur etude',
    totalBoxX + totalBoxW - 5,
    y + 13.5,
    { align: 'right' }
  );

  // Notes section
  if (input.notes && input.notes.trim()) {
    y += 28;
    if (y > pageH - 46) {
      doc.addPage();
      y = 20;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(2, 132, 199);
    doc.text(isEn ? 'PROJECT NOTES / DETAILS' : 'NOTES & DETAILS DU PROJET', margin, y);
    y += 5;
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    const noteLines = doc.splitTextToSize(safeText(input.notes, 1000), contentW);
    doc.text(noteLines.slice(0, 12), margin, y);
    y += noteLines.slice(0, 12).length * 4.5 + 4;
  }

  // Footer
  const footerY = pageH - 18;
  doc.setDrawColor(226, 232, 240);
  doc.line(margin, footerY - 5, pageW - margin, footerY - 5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(
    isEn
      ? 'This document is an indicative estimate issued by Infotech Pro Sn (Saly / Mbour, Senegal). Final pricing follows site survey.'
      : 'Document indicatif emis par Infotech Pro Sn (Saly / Mbour, Senegal). Le tarif definitif est confirme apres etude technique sur site.',
    margin,
    footerY
  );
  doc.text(
    `infotechpro.sn  |  +221 76 695 27 67  |  ${ref}`,
    margin,
    footerY + 4.5
  );

  const fileSafeRef = ref.replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`InfotechProSn_${fileSafeRef}.pdf`);
}
