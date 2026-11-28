import React from 'react';
import {
  BrandingAssets,
  GRID_SPECS,
  TehsilPhotosMap,
  TehsilReportState,
} from '../types/report';
import {
  getCenterEmblemSrc,
  getLeftPortraitSrc,
  getRightPortraitSrc,
} from '../utils/assets';
import { formatIsoToDotDate } from '../utils/dateHelpers';
import {
  buildTehsilPhotoSlides,
  computeTehsilSummary,
} from '../utils/tehsilHelpers';

interface PrintTehsilSlidesProps {
  state: TehsilReportState;
  branding: BrandingAssets;
  photosMap: TehsilPhotosMap;
}

export const PrintTehsilSlides: React.FC<PrintTehsilSlidesProps> = ({
  state,
  branding,
  photosMap,
}) => {
  const dotDate = formatIsoToDotDate(state.reportDateIso);
  const summary = computeTehsilSummary(state.tehsils, photosMap);
  const photoSlides = buildTehsilPhotoSlides(
    state.tehsils,
    photosMap,
    state.gridLayout
  );
  const spec = GRID_SPECS[state.gridLayout] || GRID_SPECS['4x2'];

  return (
    <div id="printSlidesContainer" aria-hidden="true">
      {/* Print Slide 1 */}
      <div className="print-slide-page flex flex-col items-center justify-between px-[0.45in] py-[0.28in] bg-white">
        <div className="absolute top-0 left-0 right-0 h-[0.08in] bg-[#047857]" />
        <div className="absolute bottom-0 left-0 right-0 h-[0.06in] bg-[#047857]" />

        <div className="w-full flex items-start justify-between pt-[0.08in]">
          <div className="w-[1.42in] h-[1.42in] rounded-full overflow-hidden border-4 border-white shadow-md shrink-0">
            <img
              src={getLeftPortraitSrc(branding)}
              alt="Left Portrait"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 flex flex-col items-center text-center pt-[0.1in] px-[0.25in]">
            <div className="text-[28pt] font-black text-[#047857] tracking-wide leading-[1.1] uppercase">
              {state.initiativeHeader}
            </div>
            <div className="mt-[0.12in] w-[1.55in] h-[1.38in] flex items-center justify-center">
              <img
                src={getCenterEmblemSrc(branding)}
                alt="Punjab Emblem"
                referrerPolicy="no-referrer"
                className="max-w-full max-h-full object-contain"
              />
            </div>
          </div>
          <div className="w-[1.42in] h-[1.42in] rounded-full overflow-hidden border-4 border-white shadow-md shrink-0">
            <img
              src={getRightPortraitSrc(branding)}
              alt="Right Portrait"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="text-center w-full">
          <div className="text-[24pt] font-extrabold text-[#065f46] leading-[1.2] uppercase">
            {state.departmentName}
          </div>
          <div className="text-[28pt] font-black text-[#0f172a] leading-[1.15] mt-[0.06in] uppercase">
            {state.reportTitle}
          </div>
        </div>

        <div className="w-[74%] h-[0.15in] rounded-full bg-[#475569]" />

        <div className="text-[30pt] font-black text-[#0f172a] pb-[0.1in] tabular-nums">
          {dotDate}
        </div>
      </div>

      {/* Print Slide 2: Tehsil-Wise Table */}
      <div className="print-slide-page flex flex-col px-[0.42in] py-[0.34in] bg-white">
        <div className="absolute top-0 left-0 right-0 h-[0.08in] bg-[#047857]" />
        <div className="absolute bottom-0 left-0 right-0 h-[0.06in] bg-[#047857]" />

        <div className="text-center mb-[0.25in]">
          <div className="text-[30pt] font-black text-[#064e3b] leading-none">
            Tehsil-Wise Daily Report
          </div>
          <div className="w-[1.25in] h-[0.05in] bg-[#059669] rounded-full mx-auto mt-[0.1in]" />
          <div className="text-[12pt] font-bold text-[#64748b] mt-[0.08in] uppercase">
            {state.departmentName} — {state.reportTitle}
          </div>
        </div>

        <div className="flex-1 flex items-center">
          <table className="w-full border-collapse border-2 border-[#065f46]">
            <thead>
              <tr className="bg-[#065f46] text-white">
                <th className="w-[7%] py-[0.16in] px-[0.1in] text-[13pt] font-extrabold border border-[#047857] text-center">
                  Sr.
                </th>
                <th className="w-[26%] py-[0.16in] px-[0.14in] text-[14pt] font-extrabold border border-[#047857] text-left">
                  Name of Tehsil
                </th>
                <th className="w-[18%] py-[0.16in] px-[0.1in] text-[12pt] font-extrabold border border-[#047857] text-center">
                  {state.prevYearLabel}
                </th>
                <th className="w-[18%] py-[0.16in] px-[0.1in] text-[12pt] font-extrabold border border-[#047857] text-center">
                  {state.currYearLabel}
                </th>
                <th className="w-[15%] py-[0.16in] px-[0.1in] text-[13pt] font-extrabold border border-[#047857] text-center">
                  Today
                  <br />
                  <span className="text-[#a7f3d0] text-[11pt] tabular-nums">
                    {dotDate}
                  </span>
                </th>
                <th className="w-[16%] py-[0.16in] px-[0.1in] text-[14pt] font-extrabold border border-[#047857] bg-[#064e3b] text-center">
                  Tehsil Total
                </th>
              </tr>
            </thead>
            <tbody>
              {summary.rows.map((row, idx) => (
                <tr
                  key={row.id}
                  className={
                    idx % 2 === 0
                      ? 'bg-white text-[#0f172a]'
                      : 'bg-[#f8fafc] text-[#0f172a]'
                  }
                >
                  <td className="py-[0.16in] px-[0.1in] text-[14pt] font-bold border border-[#065f46] text-center tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="py-[0.16in] px-[0.14in] text-[15pt] font-extrabold border border-[#065f46] text-left">
                    Tehsil {row.name}
                  </td>
                  <td className="py-[0.16in] px-[0.1in] text-[16pt] font-extrabold border border-[#065f46] text-center tabular-nums">
                    {row.prevYearVal.toLocaleString()}
                  </td>
                  <td className="py-[0.16in] px-[0.1in] text-[16pt] font-extrabold border border-[#065f46] text-center tabular-nums">
                    {row.currYearVal.toLocaleString()}
                  </td>
                  <td className="py-[0.16in] px-[0.1in] text-[17pt] font-black border border-[#065f46] bg-[#ecfdf5] text-[#065f46] text-center tabular-nums">
                    {row.effectiveTodayVal.toLocaleString()}
                  </td>
                  <td className="py-[0.16in] px-[0.1in] text-[18pt] font-black border border-[#065f46] bg-[#fffbeb] text-[#0f172a] text-center tabular-nums">
                    {row.total.toLocaleString()}
                  </td>
                </tr>
              ))}
              <tr className="bg-[#064e3b] text-white">
                <td className="py-[0.18in] px-[0.1in] border border-[#065f46]" />
                <td className="py-[0.18in] px-[0.14in] text-[16pt] font-black border border-[#047857] text-left">
                  District Jhang Total
                </td>
                <td className="py-[0.18in] px-[0.1in] text-[18pt] font-black border border-[#047857] text-center tabular-nums">
                  {summary.districtPrevYear.toLocaleString()}
                </td>
                <td className="py-[0.18in] px-[0.1in] text-[18pt] font-black border border-[#047857] text-center tabular-nums">
                  {summary.districtCurrYear.toLocaleString()}
                </td>
                <td className="py-[0.18in] px-[0.1in] text-[19pt] font-black border border-[#047857] bg-[#047857] text-center tabular-nums">
                  {summary.districtToday.toLocaleString()}
                </td>
                <td className="py-[0.18in] px-[0.1in] text-[20pt] font-black border border-[#065f46] bg-[#fde68a] text-[#0f172a] text-center tabular-nums">
                  {summary.districtGrandTotal.toLocaleString()}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Print Slides 3+: Tehsil-Wise Photo Slides */}
      {photoSlides.map((desc) => (
        <div
          key={`${desc.tehsilId}-${desc.tehsilPageIndex}`}
          className="print-slide-page flex flex-col bg-white"
        >
          <div className="h-[0.52in] bg-[#065f46] text-white px-[0.25in] flex items-center justify-between shrink-0">
            <div className="text-[14pt] font-black uppercase">
              Tehsil {desc.tehsilName} — Daily Pictures ({desc.startIndex}–
              {desc.endIndex} of {desc.totalTehsilPhotos})
            </div>
            <div className="text-[12pt] font-extrabold text-[#fde68a] tabular-nums">
              {dotDate}
              {desc.tehsilTotalPages > 1
                ? ` · Page ${desc.tehsilPageIndex + 1}/${desc.tehsilTotalPages}`
                : ''}
            </div>
          </div>

          <div className="flex-1 p-[0.18in]">
            <div
              className="w-full h-full grid gap-[0.11in]"
              style={{
                gridTemplateColumns: `repeat(${spec.cols}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${spec.rows}, minmax(0, 1fr))`,
              }}
            >
              {desc.photos.map((p) => (
                <div
                  key={p.id}
                  className="w-full h-full flex items-center justify-center bg-[#f8fafc] border border-[#e2e8f0] rounded-md overflow-hidden p-[2px]"
                >
                  <img
                    src={p.dataUrl}
                    alt={p.name}
                    referrerPolicy="no-referrer"
                    className={
                      state.fitMode === 'cover'
                        ? 'w-full h-full object-cover'
                        : 'max-w-full max-h-full object-contain'
                    }
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};
