import PptxGenJS from 'pptxgenjs';
import { jsPDF } from 'jspdf';
import {
  BrandingAssets,
  GRID_SPECS,
  PDF_MIME,
  PPTX_MIME,
  TehsilPhotosMap,
  TehsilReportState,
} from '../types/report';
import {
  getCenterEmblemSrc,
  getLeftPortraitSrc,
  getRightPortraitSrc,
} from './assets';
import { formatIsoToDotDate, yieldFrame } from './dateHelpers';
import { ExportProgressCallback, GeneratedExportResult } from './exporters';
import {
  preparePhotoForCell,
  renderCircularPortraitPng,
  renderEmblemToPng,
} from './imageProcessing';
import {
  buildTehsilPhotoSlides,
  computeTehsilSummary,
  getTotalTehsilPhotosCount,
} from './tehsilHelpers';

export function getTehsilExportBaseFilename(reportDateIso: string): string {
  return `Tehsil Wise Daily Report District Jhang-${formatIsoToDotDate(reportDateIso)}`;
}

export async function buildTehsilPptxExport(
  state: TehsilReportState,
  branding: BrandingAssets,
  photosMap: TehsilPhotosMap,
  onProgress: ExportProgressCallback
): Promise<GeneratedExportResult> {
  onProgress('Initializing 16:9 Tehsil-Wise slides...', 6);
  await yieldFrame();

  const pptx = new PptxGenJS();
  pptx.layout = 'LAYOUT_16x9'; // 10in x 5.625in
  pptx.author = state.departmentName;
  const dotDate = formatIsoToDotDate(state.reportDateIso);
  pptx.title = `${state.reportTitle} - ${dotDate}`;

  // SLIDE 1: TITLE SLIDE
  onProgress('Creating Slide 1 (Title Slide & Portraits)...', 14);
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
    getLeftPortraitSrc(branding),
    420
  );
  const rightCirclePng = await renderCircularPortraitPng(
    getRightPortraitSrc(branding),
    420
  );
  const emblemObj = await renderEmblemToPng(
    getCenterEmblemSrc(branding),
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
    fontSize: 30,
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

  // SLIDE 2: TEHSIL-WISE & DISTRICT JHANG TOTAL TABLE
  onProgress('Creating Slide 2 (Tehsil-Wise & District Total Table)...', 24);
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

  slide2.addText('Tehsil-Wise Daily Report', {
    x: 0.5,
    y: 0.28,
    w: 9.0,
    h: 0.56,
    fontSize: 32,
    bold: true,
    color: '064E3B',
    align: 'center',
    fontFace: 'Arial',
  });
  slide2.addShape(pptx.ShapeType.roundRect, {
    x: 4.35,
    y: 0.88,
    w: 1.3,
    h: 0.06,
    fill: { color: '059669' },
    line: { type: 'none' },
    rectRadius: 0.5,
  });
  slide2.addText(`${state.departmentName} — ${state.reportTitle}`.toUpperCase(), {
    x: 0.5,
    y: 1.02,
    w: 9.0,
    h: 0.32,
    fontSize: 12,
    bold: true,
    color: '64748B',
    align: 'center',
    fontFace: 'Arial',
  });

  const summary = computeTehsilSummary(state.tehsils, photosMap);

  const headerRow: PptxGenJS.TableRow = [
    {
      text: 'Sr.',
      options: {
        fill: { color: '065F46' },
        color: 'FFFFFF',
        bold: true,
        fontSize: 13,
        align: 'center',
        valign: 'middle',
      },
    },
    {
      text: 'Name of Tehsil',
      options: {
        fill: { color: '065F46' },
        color: 'FFFFFF',
        bold: true,
        fontSize: 14,
        align: 'left',
        valign: 'middle',
      },
    },
    {
      text: state.prevYearLabel,
      options: {
        fill: { color: '065F46' },
        color: 'FFFFFF',
        bold: true,
        fontSize: 12,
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
        fontSize: 12,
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
        fontSize: 13,
        align: 'center',
        valign: 'middle',
      },
    },
    {
      text: 'Tehsil Total',
      options: {
        fill: { color: '064E3B' },
        color: 'FFFFFF',
        bold: true,
        fontSize: 14,
        align: 'center',
        valign: 'middle',
      },
    },
  ];

  const dataRows: PptxGenJS.TableRow[] = summary.rows.map((row, index) => {
    const rowBg = index % 2 === 0 ? 'FFFFFF' : 'F8FAFC';
    return [
      {
        text: String(index + 1),
        options: {
          fill: { color: rowBg },
          color: '475569',
          bold: true,
          fontSize: 14,
          align: 'center',
          valign: 'middle',
        },
      },
      {
        text: `Tehsil ${row.name}`,
        options: {
          fill: { color: rowBg },
          color: '0F172A',
          bold: true,
          fontSize: 15,
          align: 'left',
          valign: 'middle',
        },
      },
      {
        text: row.prevYearVal.toLocaleString(),
        options: {
          fill: { color: rowBg },
          color: '0F172A',
          bold: true,
          fontSize: 16,
          align: 'center',
          valign: 'middle',
        },
      },
      {
        text: row.currYearVal.toLocaleString(),
        options: {
          fill: { color: rowBg },
          color: '0F172A',
          bold: true,
          fontSize: 16,
          align: 'center',
          valign: 'middle',
        },
      },
      {
        text: row.effectiveTodayVal.toLocaleString(),
        options: {
          fill: { color: 'ECFDF5' },
          color: '065F46',
          bold: true,
          fontSize: 17,
          align: 'center',
          valign: 'middle',
        },
      },
      {
        text: row.total.toLocaleString(),
        options: {
          fill: { color: 'FFFBEB' },
          color: '0F172A',
          bold: true,
          fontSize: 18,
          align: 'center',
          valign: 'middle',
        },
      },
    ];
  });

  const districtTotalRow: PptxGenJS.TableRow = [
    {
      text: '',
      options: {
        fill: { color: '064E3B' },
        color: 'FFFFFF',
        bold: true,
        fontSize: 14,
        align: 'center',
        valign: 'middle',
      },
    },
    {
      text: 'District Jhang Total',
      options: {
        fill: { color: '064E3B' },
        color: 'FFFFFF',
        bold: true,
        fontSize: 16,
        align: 'left',
        valign: 'middle',
      },
    },
    {
      text: summary.districtPrevYear.toLocaleString(),
      options: {
        fill: { color: '064E3B' },
        color: 'FFFFFF',
        bold: true,
        fontSize: 17,
        align: 'center',
        valign: 'middle',
      },
    },
    {
      text: summary.districtCurrYear.toLocaleString(),
      options: {
        fill: { color: '064E3B' },
        color: 'FFFFFF',
        bold: true,
        fontSize: 17,
        align: 'center',
        valign: 'middle',
      },
    },
    {
      text: summary.districtToday.toLocaleString(),
      options: {
        fill: { color: '047857' },
        color: 'FFFFFF',
        bold: true,
        fontSize: 19,
        align: 'center',
        valign: 'middle',
      },
    },
    {
      text: summary.districtGrandTotal.toLocaleString(),
      options: {
        fill: { color: 'FDE68A' },
        color: '0F172A',
        bold: true,
        fontSize: 20,
        align: 'center',
        valign: 'middle',
      },
    },
  ];

  slide2.addTable([headerRow, ...dataRows, districtTotalRow], {
    x: 0.4,
    y: 1.5,
    w: 9.2,
    colW: [0.6, 2.35, 1.7, 1.7, 1.4, 1.45],
    rowH: [0.76, 0.56, 0.56, 0.56, 0.56, 0.68],
    border: { pt: 1.25, color: '065F46' },
    fontFace: 'Arial',
  });

  // SLIDES 3+: TEHSIL-WISE PHOTO EVIDENCE SLIDES
  const photoSlides = buildTehsilPhotoSlides(
    state.tehsils,
    photosMap,
    state.gridLayout
  );
  const spec = GRID_SPECS[state.gridLayout] || GRID_SPECS['4x2'];
  const totalPhotos = Math.max(1, getTotalTehsilPhotosCount(photosMap));
  const headerStripH = 0.56;
  const marginX = 0.22;
  const topY = 0.66;
  const bottomMargin = 0.2;
  const gapX = 0.13;
  const gapY = 0.12;
  const cellW = (10 - marginX * 2 - gapX * (spec.cols - 1)) / spec.cols;
  const cellH =
    (5.625 - topY - bottomMargin - gapY * (spec.rows - 1)) / spec.rows;
  const cellAspect = cellW / cellH;

  let processed = 0;

  for (const desc of photoSlides) {
    const pSlide = pptx.addSlide();
    pSlide.background = { color: 'FFFFFF' };

    // Top Tehsil Banner Bar
    pSlide.addShape(pptx.ShapeType.rect, {
      x: 0,
      y: 0,
      w: 10,
      h: headerStripH,
      fill: { color: '065F46' },
      line: { type: 'none' },
    });
    pSlide.addText(
      `TEHSIL ${desc.tehsilName.toUpperCase()} — DAILY PICTURES (${desc.startIndex}–${desc.endIndex} of ${desc.totalTehsilPhotos})`,
      {
        x: 0.28,
        y: 0.08,
        w: 6.9,
        h: 0.4,
        fontSize: 15,
        bold: true,
        color: 'FFFFFF',
        align: 'left',
        valign: 'middle',
        fontFace: 'Arial',
      }
    );
    pSlide.addText(
      `${dotDate}${
        desc.tehsilTotalPages > 1
          ? `  ·  Page ${desc.tehsilPageIndex + 1}/${desc.tehsilTotalPages}`
          : ''
      }`,
      {
        x: 7.2,
        y: 0.08,
        w: 2.52,
        h: 0.4,
        fontSize: 13,
        bold: true,
        color: 'FDE68A',
        align: 'right',
        valign: 'middle',
        fontFace: 'Arial',
      }
    );

    for (let i = 0; i < desc.photos.length; i++) {
      const photo = desc.photos[i];
      const col = i % spec.cols;
      const row = Math.floor(i / spec.cols);
      const boxX = marginX + col * (cellW + gapX);
      const boxY = topY + row * (cellH + gapY);

      const prepared = await preparePhotoForCell(
        photo,
        state.fitMode,
        cellAspect
      );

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
        `Adding Tehsil ${desc.tehsilName} photo ${processed} of ${totalPhotos}...`,
        28 + (processed / totalPhotos) * 60
      );
      if (processed % 3 === 0) await yieldFrame();
    }
  }

  onProgress('Packaging Tehsil-Wise PowerPoint file...', 92);
  await yieldFrame();

  const pptxOutput = await pptx.write({ outputType: 'blob' });
  const blob =
    pptxOutput instanceof Blob
      ? pptxOutput
      : new Blob([pptxOutput as ArrayBuffer], { type: PPTX_MIME });

  return {
    blob,
    filename: `${getTehsilExportBaseFilename(state.reportDateIso)}.pptx`,
    mimeType: PPTX_MIME,
  };
}

export async function buildTehsilPdfExport(
  state: TehsilReportState,
  branding: BrandingAssets,
  photosMap: TehsilPhotosMap,
  onProgress: ExportProgressCallback
): Promise<GeneratedExportResult> {
  onProgress('Creating 16:9 Tehsil-Wise PDF...', 6);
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

  function drawCellText(
    text: string,
    x: number,
    y: number,
    w: number,
    h: number,
    fontSize: number,
    align: 'center' | 'left',
    colorRgb: [number, number, number]
  ) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(fontSize);
    doc.setTextColor(colorRgb[0], colorRgb[1], colorRgb[2]);
    const pad = 12;
    const lines: string[] = doc.splitTextToSize(String(text || ''), w - pad * 2);
    const lineHeight = fontSize * 1.22;
    const totalTextH = lines.length * lineHeight;
    const startY = y + (h - totalTextH) / 2 + fontSize * 0.82;
    lines.forEach((line, idx) => {
      const tx = align === 'left' ? x + pad : x + w / 2;
      doc.text(line, tx, startY + idx * lineHeight, { align });
    });
  }

  // SLIDE 1: TITLE SLIDE
  onProgress('Drawing Slide 1 (Title Slide & Portraits)...', 14);
  await yieldFrame();

  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, W, H, 'F');
  doc.setFillColor(4, 120, 87);
  doc.rect(0, 0, W, 8, 'F');
  doc.rect(0, H - 6, W, 6, 'F');

  const leftCirclePng = await renderCircularPortraitPng(
    getLeftPortraitSrc(branding),
    420
  );
  const rightCirclePng = await renderCircularPortraitPng(
    getRightPortraitSrc(branding),
    420
  );
  const emblemObj = await renderEmblemToPng(
    getCenterEmblemSrc(branding),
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
  doc.setFontSize(30);
  doc.setTextColor(15, 23, 42);
  doc.text(state.reportTitle.toUpperCase(), W / 2, 330, { align: 'center' });

  doc.setFillColor(148, 163, 184);
  doc.roundedRect(126, 376, W - 252, 16, 8, 8, 'F');
  doc.setFillColor(71, 85, 105);
  doc.roundedRect(124, 372, W - 248, 16, 8, 8, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(34);
  doc.setTextColor(15, 23, 42);
  doc.text(dotDate, W / 2, 462, { align: 'center' });

  // SLIDE 2: TEHSIL-WISE TABLE
  onProgress('Drawing Slide 2 (Tehsil-Wise & District Total Table)...', 24);
  await yieldFrame();

  doc.addPage([W, H], 'landscape');
  doc.setFillColor(255, 255, 255);
  doc.rect(0, 0, W, H, 'F');
  doc.setFillColor(4, 120, 87);
  doc.rect(0, 0, W, 8, 'F');
  doc.rect(0, H - 6, W, 6, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(34);
  doc.setTextColor(6, 78, 59);
  doc.text('Tehsil-Wise Daily Report', W / 2, 66, { align: 'center' });

  doc.setFillColor(5, 150, 105);
  doc.roundedRect(W / 2 - 62, 80, 124, 5, 2.5, 2.5, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(100, 116, 139);
  doc.text(`${state.departmentName} — ${state.reportTitle}`.toUpperCase(), W / 2, 106, {
    align: 'center',
  });

  const summary = computeTehsilSummary(state.tehsils, photosMap);
  const tableX = 38;
  let curY = 142;
  const colWidths = [56, 226, 164, 164, 136, 138]; // sum = 884
  const headerH = 74;
  const rowH = 54;
  const footerH = 66;

  doc.setLineWidth(1.25);
  doc.setDrawColor(6, 95, 70);

  const headers = [
    'Sr.',
    'Name of Tehsil',
    state.prevYearLabel,
    state.currYearLabel,
    `Today\n${dotDate}`,
    'Tehsil Total',
  ];
  let curX = tableX;
  for (let c = 0; c < 6; c++) {
    const cw = colWidths[c];
    if (c === 5) doc.setFillColor(6, 78, 59);
    else doc.setFillColor(6, 95, 70);
    doc.rect(curX, curY, cw, headerH, 'FD');

    if (c === 4) {
      drawCellText('Today', curX, curY + 6, cw, 30, 14, 'center', [255, 255, 255]);
      drawCellText(dotDate, curX, curY + 34, cw, 30, 13, 'center', [167, 243, 208]);
    } else {
      drawCellText(
        headers[c],
        curX,
        curY,
        cw,
        headerH,
        c === 1 || c === 5 ? 14 : 12.5,
        c === 1 ? 'left' : 'center',
        [255, 255, 255]
      );
    }
    curX += cw;
  }
  curY += headerH;

  summary.rows.forEach((row, idx) => {
    curX = tableX;
    const isAlt = idx % 2 === 1;
    const vals = [
      String(idx + 1),
      `Tehsil ${row.name}`,
      row.prevYearVal.toLocaleString(),
      row.currYearVal.toLocaleString(),
      row.effectiveTodayVal.toLocaleString(),
      row.total.toLocaleString(),
    ];

    for (let c = 0; c < 6; c++) {
      const cw = colWidths[c];
      if (c === 4) doc.setFillColor(236, 253, 245);
      else if (c === 5) doc.setFillColor(255, 251, 235);
      else if (isAlt) doc.setFillColor(248, 250, 252);
      else doc.setFillColor(255, 255, 255);
      doc.rect(curX, curY, cw, rowH, 'FD');

      const txtColor: [number, number, number] =
        c === 0 ? [71, 85, 105] : c === 4 ? [6, 95, 70] : [15, 23, 42];
      const fSize = c === 5 ? 17 : c === 4 ? 16 : 15;
      drawCellText(
        vals[c],
        curX,
        curY,
        cw,
        rowH,
        fSize,
        c === 1 ? 'left' : 'center',
        txtColor
      );
      curX += cw;
    }
    curY += rowH;
  });

  curX = tableX;
  const totalVals = [
    '',
    'District Jhang Total',
    summary.districtPrevYear.toLocaleString(),
    summary.districtCurrYear.toLocaleString(),
    summary.districtToday.toLocaleString(),
    summary.districtGrandTotal.toLocaleString(),
  ];
  for (let c = 0; c < 6; c++) {
    const cw = colWidths[c];
    if (c === 5) doc.setFillColor(253, 230, 138);
    else if (c === 4) doc.setFillColor(4, 120, 87);
    else doc.setFillColor(6, 78, 59);
    doc.rect(curX, curY, cw, footerH, 'FD');

    const txtColor: [number, number, number] =
      c === 5 ? [15, 23, 42] : [255, 255, 255];
    const fSize = c === 5 ? 19 : c === 4 ? 18 : 16;
    drawCellText(
      totalVals[c],
      curX,
      curY,
      cw,
      footerH,
      fSize,
      c === 1 ? 'left' : 'center',
      txtColor
    );
    curX += cw;
  }

  // SLIDES 3+: TEHSIL-WISE PHOTO EVIDENCE SLIDES
  const photoSlides = buildTehsilPhotoSlides(
    state.tehsils,
    photosMap,
    state.gridLayout
  );
  const spec = GRID_SPECS[state.gridLayout] || GRID_SPECS['4x2'];
  const totalPhotos = Math.max(1, getTotalTehsilPhotosCount(photosMap));
  const headerStripH = 54;
  const marginX = 20;
  const topY = 64;
  const bottomMargin = 18;
  const gapX = 12;
  const gapY = 12;
  const cellW = (W - marginX * 2 - gapX * (spec.cols - 1)) / spec.cols;
  const cellH =
    (H - topY - bottomMargin - gapY * (spec.rows - 1)) / spec.rows;
  const cellAspect = cellW / cellH;

  let processed = 0;

  for (const desc of photoSlides) {
    doc.addPage([W, H], 'landscape');
    doc.setFillColor(255, 255, 255);
    doc.rect(0, 0, W, H, 'F');

    // Top Tehsil Banner Bar
    doc.setFillColor(6, 95, 70);
    doc.rect(0, 0, W, headerStripH, 'F');
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.setTextColor(255, 255, 255);
    doc.text(
      `TEHSIL ${desc.tehsilName.toUpperCase()} — DAILY PICTURES (${desc.startIndex}–${desc.endIndex} of ${desc.totalTehsilPhotos})`,
      26,
      32
    );

    doc.setFontSize(13);
    doc.setTextColor(253, 230, 138);
    const rightTxt = `${dotDate}${
      desc.tehsilTotalPages > 1
        ? `  ·  Page ${desc.tehsilPageIndex + 1}/${desc.tehsilTotalPages}`
        : ''
    }`;
    doc.text(rightTxt, W - 26, 32, { align: 'right' });

    for (let i = 0; i < desc.photos.length; i++) {
      const photo = desc.photos[i];
      const col = i % spec.cols;
      const row = Math.floor(i / spec.cols);
      const boxX = marginX + col * (cellW + gapX);
      const boxY = topY + row * (cellH + gapY);

      const prepared = await preparePhotoForCell(
        photo,
        state.fitMode,
        cellAspect
      );

      if (state.fitMode === 'cover') {
        doc.addImage(
          prepared.dataUrl,
          'JPEG',
          boxX,
          boxY,
          cellW,
          cellH,
          undefined,
          'FAST'
        );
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
        `Adding Tehsil ${desc.tehsilName} photo ${processed} of ${totalPhotos} to PDF...`,
        26 + (processed / totalPhotos) * 64
      );
      if (processed % 3 === 0) await yieldFrame();
    }
  }

  onProgress('Finalizing Tehsil-Wise PDF...', 94);
  await yieldFrame();

  const pdfBlob = doc.output('blob');
  return {
    blob: pdfBlob,
    filename: `${getTehsilExportBaseFilename(state.reportDateIso)}.pdf`,
    mimeType: PDF_MIME,
  };
}
