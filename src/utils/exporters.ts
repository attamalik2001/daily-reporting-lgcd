import PptxGenJS from 'pptxgenjs';
import { jsPDF } from 'jspdf';
import {
  GRID_SPECS,
  PDF_MIME,
  PPTX_MIME,
  PhotoItem,
  ReportState,
} from '../types/report';
import {
  getCenterEmblemSrc,
  getLeftPortraitSrc,
  getRightPortraitSrc,
} from './assets';
import { formatIsoToDotDate, yieldFrame } from './dateHelpers';
import {
  preparePhotoForCell,
  renderCircularPortraitPng,
  renderEmblemToPng,
} from './imageProcessing';

export interface ExportProgressCallback {
  (status: string, pct: number): void;
}

export interface GeneratedExportResult {
  blob: Blob;
  filename: string;
  mimeType: string;
}

function getTodayCount(state: ReportState, photos: PhotoItem[]): number {
  return state.manualOverride
    ? Math.max(0, Number(state.manualTodayVal) || 0)
    : photos.length;
}

function getGrandTotal(state: ReportState, photos: PhotoItem[]): number {
  return (
    Math.max(0, Number(state.prevYearVal) || 0) +
    Math.max(0, Number(state.currYearVal) || 0) +
    getTodayCount(state, photos)
  );
}

export function getExportBaseFilename(
  reportDateIso: string,
  reportTitle?: string
): string {
  const dotDate = formatIsoToDotDate(reportDateIso);
  if (reportTitle && /suthra/i.test(reportTitle)) {
    return `Daily Suthra Punjab Report-${dotDate}`;
  }
  return `Culling of Stray Dogs Tehsil Jhang-${dotDate}`;
}

export async function buildPptxExport(
  state: ReportState,
  photos: PhotoItem[],
  onProgress: ExportProgressCallback
): Promise<GeneratedExportResult> {
  onProgress('Initializing 16:9 widescreen slides...', 6);
  await yieldFrame();

  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9'; // 10in x 5.625in
  pptx.author = state.departmentName;
  const dotDate = formatIsoToDotDate(state.reportDateIso);
  pptx.title = `${state.reportTitle} - ${dotDate}`;

  // SLIDE 1: TITLE SLIDE
  onProgress('Creating Slide 1 (Title Slide & Circular Portraits)...', 14);
  await yieldFrame();

  const slide1 = pptx.addSlide();
  slide1.background = { color: 'FFFFFF' };
  slide1.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 10,
    h: 0.08,
    fill: { color: '047857' },
    line: { type: 'none' },
  });
  slide1.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 5.565,
    w: 10,
    h: 0.06,
    fill: { color: '047857' },
    line: { type: 'none' },
  });

  const leftCirclePng = await renderCircularPortraitPng(
    getLeftPortraitSrc(state.branding),
    420
  );
  const rightCirclePng = await renderCircularPortraitPng(
    getRightPortraitSrc(state.branding),
    420
  );
  const emblemObj = await renderEmblemToPng(
    getCenterEmblemSrc(state.branding),
    480,
    420
  );

  slide1.addImage({ data: leftCirclePng, x: 0.42, y: 0.28, w: 1.45, h: 1.45 });
  slide1.addImage({ data: rightCirclePng, x: 8.13, y: 0.28, w: 1.45, h: 1.45 });

  slide1.addText(state.initiativeHeader.toUpperCase(), {
    x: 2.0,
    y: 0.34,
    w: 6.0,
    h: 0.55,
    fontSize: 28,
    bold: true,
    color: '047857',
    align: 'center',
    fontFace: 'Arial',
  });

  const maxEmbW = 1.65;
  const maxEmbH = 1.45;
  const embAspect = emblemObj.width / emblemObj.height;
  let ew = maxEmbW;
  let eh = ew / embAspect;
  if (eh > maxEmbH) {
    eh = maxEmbH;
    ew = eh * embAspect;
  }
  slide1.addImage({
    data: emblemObj.dataUrl,
    x: (10 - ew) / 2,
    y: 0.94 + (maxEmbH - eh) / 2,
    w: ew,
    h: eh,
  });

  slide1.addText(state.departmentName.toUpperCase(), {
    x: 0.5,
    y: 2.52,
    w: 9.0,
    h: 0.52,
    fontSize: 25,
    bold: true,
    color: '065F46',
    align: 'center',
    fontFace: 'Arial',
  });

  slide1.addText(state.reportTitle.toUpperCase(), {
    x: 0.5,
    y: 3.12,
    w: 9.0,
    h: 0.68,
    fontSize: 36,
    bold: true,
    color: '0F172A',
    align: 'center',
    fontFace: 'Arial',
  });

  slide1.addShape(pptx.ShapeType.roundRect, {
    x: 1.3,
    y: 4.02,
    w: 7.4,
    h: 0.16,
    fill: { color: '475569' },
    line: { type: 'none' },
    rectRadius: 0.5,
    shadow: {
      type: 'outer',
      color: '0F172A',
      blur: 8,
      offset: 4,
      angle: 90,
      opacity: 0.32,
    },
  });

  slide1.addText(dotDate, {
    x: 2.0,
    y: 4.48,
    w: 6.0,
    h: 0.65,
    fontSize: 32,
    bold: true,
    color: '0F172A',
    align: 'center',
    fontFace: 'Arial',
  });

  // SLIDE 2: NATIVE EDITABLE DAILY REPORT TABLE
  onProgress('Creating Slide 2 (Editable Daily Report Table)...', 24);
  await yieldFrame();

  const slide2 = pptx.addSlide();
  slide2.background = { color: 'FFFFFF' };
  slide2.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 0,
    w: 10,
    h: 0.08,
    fill: { color: '047857' },
    line: { type: 'none' },
  });
  slide2.addShape(pptx.ShapeType.rect, {
    x: 0,
    y: 5.565,
    w: 10,
    h: 0.06,
    fill: { color: '047857' },
    line: { type: 'none' },
  });

  slide2.addText('Daily Report', {
    x: 0.5,
    y: 0.42,
    w: 9.0,
    h: 0.65,
    fontSize: 38,
    bold: true,
    color: '064E3B',
    align: 'center',
    fontFace: 'Arial',
  });
  slide2.addShape(pptx.ShapeType.roundRect, {
    x: 4.35,
    y: 1.12,
    w: 1.3,
    h: 0.07,
    fill: { color: '059669' },
    line: { type: 'none' },
    rectRadius: 0.5,
  });
  slide2.addText(`${state.departmentName} — ${state.reportTitle}`.toUpperCase(), {
    x: 0.5,
    y: 1.3,
    w: 9.0,
    h: 0.35,
    fontSize: 14,
    bold: true,
    color: '64748B',
    align: 'center',
    fontFace: 'Arial',
  });

  const tableRows: PptxGenJS.TableRow[] = [
    [
      {
        text: 'Name of LG',
        options: {
          fill: { color: '065F46' },
          color: 'FFFFFF',
          bold: true,
          fontSize: 17,
          align: 'center',
          valign: 'middle',
        },
      },
      {
        text: state.prevYearLabel,
        options: {
          fill: { color: '065F46' },
          color: 'FFFFFF',
          bold: true,
          fontSize: 16,
          align: 'center',
          valign: 'middle',
        },
      },
      {
        text: state.currYearLabel,
        options: {
          fill: { color: '065F46' },
          color: 'FFFFFF',
          bold: true,
          fontSize: 16,
          align: 'center',
          valign: 'middle',
        },
      },
      {
        text: `Today\n${dotDate}`,
        options: {
          fill: { color: '065F46' },
          color: 'FFFFFF',
          bold: true,
          fontSize: 17,
          align: 'center',
          valign: 'middle',
        },
      },
      {
        text: 'Total',
        options: {
          fill: { color: '064E3B' },
          color: 'FFFFFF',
          bold: true,
          fontSize: 18,
          align: 'center',
          valign: 'middle',
        },
      },
    ],
    [
      {
        text: state.lgName,
        options: {
          fill: { color: 'F8FAFC' },
          color: '0F172A',
          bold: true,
          fontSize: 18,
          align: 'center',
          valign: 'middle',
        },
      },
      {
        text: String(state.prevYearVal),
        options: {
          fill: { color: 'F8FAFC' },
          color: '0F172A',
          bold: true,
          fontSize: 24,
          align: 'center',
          valign: 'middle',
        },
      },
      {
        text: String(state.currYearVal),
        options: {
          fill: { color: 'F8FAFC' },
          color: '0F172A',
          bold: true,
          fontSize: 24,
          align: 'center',
          valign: 'middle',
        },
      },
      {
        text: String(getTodayCount(state, photos)),
        options: {
          fill: { color: 'D1FAE5' },
          color: '065F46',
          bold: true,
          fontSize: 28,
          align: 'center',
          valign: 'middle',
        },
      },
      {
        text: String(getGrandTotal(state, photos)),
        options: {
          fill: { color: 'FEF3C7' },
          color: '0F172A',
          bold: true,
          fontSize: 28,
          align: 'center',
          valign: 'middle',
        },
      },
    ],
  ];

  slide2.addTable(tableRows, {
    x: 0.45,
    y: 2.05,
    w: 9.1,
    colW: [2.2, 1.9, 1.9, 1.55, 1.55],
    rowH: [1.05, 1.45],
    border: { pt: 1.5, color: '065F46' },
    fontFace: 'Arial',
  });

  // SLIDES 3+: DAILY PHOTO EVIDENCE SLIDES
  const spec = GRID_SPECS[state.gridLayout] || GRID_SPECS['4x2'];
  const photoSlides = photos.length === 0 ? 0 : Math.ceil(photos.length / spec.perSlide);
  const marginX = 0.22;
  const marginY = 0.22;
  const gapX = 0.13;
  const gapY = 0.13;
  const cellW = (10 - marginX * 2 - gapX * (spec.cols - 1)) / spec.cols;
  const cellH = (5.625 - marginY * 2 - gapY * (spec.rows - 1)) / spec.rows;
  const cellAspect = cellW / cellH;

  let processed = 0;
  const totalPhotos = Math.max(1, photos.length);

  for (let s = 0; s < photoSlides; s++) {
    const pSlide = pptx.addSlide();
    pSlide.background = { color: 'FFFFFF' };
    const chunk = photos.slice(s * spec.perSlide, (s + 1) * spec.perSlide);

    for (let i = 0; i < chunk.length; i++) {
      const photo = chunk[i];
      const col = i % spec.cols;
      const row = Math.floor(i / spec.cols);
      const boxX = marginX + col * (cellW + gapX);
      const boxY = marginY + row * (cellH + gapY);

      const prepared = await preparePhotoForCell(photo, state.fitMode, cellAspect);

      if (state.fitMode === 'cover') {
        pSlide.addImage({
          data: prepared.dataUrl,
          x: boxX,
          y: boxY,
          w: cellW,
          h: cellH,
        });
      } else {
        const imgAspect = prepared.w / prepared.h;
        let drawW = cellW;
        let drawH = drawW / imgAspect;
        if (drawH > cellH) {
          drawH = cellH;
          drawW = drawH * imgAspect;
        }
        pSlide.addImage({
          data: prepared.dataUrl,
          x: boxX + (cellW - drawW) / 2,
          y: boxY + (cellH - drawH) / 2,
          w: drawW,
          h: drawH,
        });
      }

      processed++;
      onProgress(
        `Adding photo ${processed} of ${photos.length}...`,
        26 + (processed / totalPhotos) * 62
      );
      if (processed % 3 === 0) await yieldFrame();
    }
  }

  onProgress('Packaging lightweight PowerPoint file...', 92);
  await yieldFrame();

  const pptxOutput = await pptx.write({ outputType: 'blob' });
  const blob =
    pptxOutput instanceof Blob
      ? pptxOutput
      : new Blob([pptxOutput as ArrayBuffer], { type: PPTX_MIME });

  return {
    blob,
    filename: `${getExportBaseFilename(state.reportDateIso, state.reportTitle)}.pptx`,
    mimeType: PPTX_MIME,
  };
}

export async function buildPdfExport(
  state: ReportState,
  photos: PhotoItem[],
  onProgress: ExportProgressCallback
): Promise<GeneratedExportResult> {
  onProgress('Creating 16:9 widescreen document...', 6);
  await yieldFrame();

  const W = 960;
  const H = 540;
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'pt',
    format: [W, H],
    compress: true,
  });

  const dotDate = formatIsoToDotDate(state.reportDateIso);

  function drawCenteredCellText(
    text: string,
    x: number,
    y: number,
    w: number,
    h: number,
    fontSize: number,
    fontStyle: 'normal' | 'bold' = 'bold',
    colorRgb: [number, number, number] = [15, 23, 42]
  ) {
    doc.setFont('helvetica', fontStyle);
    doc.setFontSize(fontSize);
    doc.setTextColor(colorRgb[0], colorRgb[1], colorRgb[2]);
    const lines: string[] = doc.splitTextToSize(String(text || ''), w - 16);
    const lineHeight = fontSize * 1.25;
    const totalTextH = lines.length * lineHeight;
    const startY = y + (h - totalTextH) / 2 + fontSize * 0.82;
    lines.forEach((line, idx) => {
      doc.text(line, x + w / 2, startY + idx * lineHeight, { align: 'center' });
    });
  }

  // SLIDE 1: TITLE SLIDE
  onProgress('Drawing Slide 1 (Title Slide & Circular Portraits)...', 14);
  await yieldFrame();

  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, W, H, 'F');
  doc.setFillColor(4, 120, 87);
  doc.rect(0, 0, W, 8, 'F');
  doc.rect(0, H - 6, W, 6, 'F');

  const leftCirclePng = await renderCircularPortraitPng(
    getLeftPortraitSrc(state.branding),
    420
  );
  const rightCirclePng = await renderCircularPortraitPng(
    getRightPortraitSrc(state.branding),
    420
  );
  const emblemObj = await renderEmblemToPng(
    getCenterEmblemSrc(state.branding),
    480,
    420
  );

  doc.addImage(leftCirclePng, 'PNG', 40, 26, 138, 138);
  doc.addImage(rightCirclePng, 'PNG', W - 40 - 138, 26, 138, 138);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(30);
  doc.setTextColor(4, 120, 87);
  doc.text(state.initiativeHeader.toUpperCase(), W / 2, 68, { align: 'center' });

  const maxEmbW = 156;
  const maxEmbH = 136;
  const embAspect = emblemObj.width / emblemObj.height;
  let ew = maxEmbW;
  let eh = ew / embAspect;
  if (eh > maxEmbH) {
    eh = maxEmbH;
    ew = eh * embAspect;
  }
  doc.addImage(
    emblemObj.dataUrl,
    'PNG',
    (W - ew) / 2,
    88 + (maxEmbH - eh) / 2,
    ew,
    eh
  );

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(26);
  doc.setTextColor(6, 95, 70);
  doc.text(state.departmentName.toUpperCase(), W / 2, 272, { align: 'center' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(38);
  doc.setTextColor(15, 23, 42);
  doc.text(state.reportTitle.toUpperCase(), W / 2, 332, { align: 'center' });

  doc.setFillColor(148, 163, 184);
  doc.roundedRect(126, 376, W - 252, 16, 8, 8, 'F');
  doc.setFillColor(71, 85, 105);
  doc.roundedRect(124, 372, W - 248, 16, 8, 8, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(34);
  doc.setTextColor(15, 23, 42);
  doc.text(dotDate, W / 2, 462, { align: 'center' });

  // SLIDE 2: VECTOR DAILY REPORT TABLE
  onProgress('Drawing Slide 2 (Vector Daily Report Table)...', 24);
  await yieldFrame();

  doc.addPage([W, H], 'landscape');
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, W, H, 'F');
  doc.setFillColor(4, 120, 87);
  doc.rect(0, 0, W, 8, 'F');
  doc.rect(0, H - 6, W, 6, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(40);
  doc.setTextColor(6, 78, 59);
  doc.text('Daily Report', W / 2, 84, { align: 'center' });

  doc.setFillColor(5, 150, 105);
  doc.roundedRect(W / 2 - 62, 98, 124, 6, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(100, 116, 139);
  doc.text(`${state.departmentName} — ${state.reportTitle}`.toUpperCase(), W / 2, 128, {
    align: 'center',
  });

  const tableX = 44;
  const tableY = 192;
  const colWidths = [212, 182, 182, 148, 148];
  const headerH = 98;
  const bodyH = 136;

  const headers = [
    'Name of LG',
    state.prevYearLabel,
    state.currYearLabel,
    `Today\n${dotDate}`,
    'Total',
  ];
  const values = [
    state.lgName,
    String(state.prevYearVal),
    String(state.currYearVal),
    String(getTodayCount(state, photos)),
    String(getGrandTotal(state, photos)),
  ];

  doc.setLineWidth(1.5);
  doc.setDrawColor(6, 95, 70);

  let curX = tableX;
  for (let c = 0; c < 5; c++) {
    const cw = colWidths[c];
    if (c === 4) doc.setFillColor(6, 78, 59);
    else doc.setFillColor(6, 95, 70);
    doc.rect(curX, tableY, cw, headerH, 'FD');

    if (c === 3) {
      drawCenteredCellText('Today', curX, tableY + 10, cw, 38, 18, 'bold', [255, 255, 255]);
      drawCenteredCellText(dotDate, curX, tableY + 46, cw, 36, 16, 'bold', [167, 243, 208]);
    } else {
      drawCenteredCellText(
        headers[c],
        curX,
        tableY,
        cw,
        headerH,
        c === 0 || c === 4 ? 18 : 16,
        'bold',
        [255, 255, 255]
      );
    }

    if (c === 3) doc.setFillColor(209, 250, 229);
    else if (c === 4) doc.setFillColor(254, 243, 199);
    else doc.setFillColor(248, 250, 252);
    doc.rect(curX, tableY + headerH, cw, bodyH, 'FD');

    const txtColor: [number, number, number] = c === 3 ? [6, 95, 70] : [15, 23, 42];
    const fSize = c === 0 ? 19 : c >= 3 ? 28 : 25;
    drawCenteredCellText(values[c], curX, tableY + headerH, cw, bodyH, fSize, 'bold', txtColor);

    curX += cw;
  }

  // SLIDES 3+: DAILY PHOTO EVIDENCE SLIDES
  const spec = GRID_SPECS[state.gridLayout] || GRID_SPECS['4x2'];
  const photoSlides = photos.length === 0 ? 0 : Math.ceil(photos.length / spec.perSlide);
  const marginX = 20;
  const marginY = 20;
  const gapX = 12;
  const gapY = 12;
  const cellW = (W - marginX * 2 - gapX * (spec.cols - 1)) / spec.cols;
  const cellH = (H - marginY * 2 - gapY * (spec.rows - 1)) / spec.rows;
  const cellAspect = cellW / cellH;

  let processed = 0;
  const totalPhotos = Math.max(1, photos.length);

  for (let s = 0; s < photoSlides; s++) {
    doc.addPage([W, H], 'landscape');
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, W, H, 'F');

    const chunk = photos.slice(s * spec.perSlide, (s + 1) * spec.perSlide);

    for (let i = 0; i < chunk.length; i++) {
      const photo = chunk[i];
      const col = i % spec.cols;
      const row = Math.floor(i / spec.cols);
      const boxX = marginX + col * (cellW + gapX);
      const boxY = marginY + row * (cellH + gapY);

      const prepared = await preparePhotoForCell(photo, state.fitMode, cellAspect);

      if (state.fitMode === 'cover') {
        doc.addImage(prepared.dataUrl, 'JPEG', boxX, boxY, cellW, cellH, undefined, 'FAST');
      } else {
        const imgAspect = prepared.w / prepared.h;
        let drawW = cellW;
        let drawH = drawW / imgAspect;
        if (drawH > cellH) {
          drawH = cellH;
          drawW = drawH * imgAspect;
        }
        doc.addImage(
          prepared.dataUrl,
          'JPEG',
          boxX + (cellW - drawW) / 2,
          boxY + (cellH - drawH) / 2,
          drawW,
          drawH,
          undefined,
          'FAST'
        );
      }

      processed++;
      onProgress(
        `Adding photo ${processed} of ${photos.length} to PDF...`,
        26 + (processed / totalPhotos) * 64
      );
      if (processed % 3 === 0) await yieldFrame();
    }
  }

  onProgress('Finalizing PDF & preparing Share sheet...', 94);
  await yieldFrame();

  const pdfBlob = doc.output('blob');
  return {
    blob: pdfBlob,
    filename: `${getExportBaseFilename(state.reportDateIso, state.reportTitle)}.pdf`,
    mimeType: PDF_MIME,
  };
}
