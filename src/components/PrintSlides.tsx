import React from 'react';
import { GRID_SPECS, PhotoItem, ReportState } from '../types/report';
import {
  getCenterEmblemSrc,
  getLeftPortraitSrc,
  getRightPortraitSrc,
} from '../utils/assets';
import { formatIsoToDotDate } from '../utils/dateHelpers';

interface PrintSlidesProps {
  state: ReportState;
  photos: PhotoItem[];
  todayCount: number;
  grandTotal: number;
}

export const PrintSlides: React.FC<PrintSlidesProps> = ({
  state,
  photos,
  todayCount,
  grandTotal,
}) => {
  const dotDate = formatIsoToDotDate(state.reportDateIso);
  const spec = GRID_SPECS[state.gridLayout] || GRID_SPECS['4x2'];
  const photoSlides =
    photos.length === 0 ? 0 : Math.ceil(photos.length / spec.perSlide);

  return (
    <div id="printSlidesContainer" aria-hidden="true">
      {/* Print Slide 1 */}
      <div className="print-slide-page flex flex-col items-center justify-between px-[0.45in] py-[0.28in] bg-white">
        <div className="absolute top-0 left-0 right-0 h-[0.08in] bg-[#047857]" />
        <div className="absolute bottom-0 left-0 right-0 h-[0.06in] bg-[#047857]" />

        <div className="w-full flex items-start justify-between pt-[0.08in]">
          <div className="w-[1.42in] h-[1.42in] rounded-full overflow-hidden border-4 border-white shadow-md shrink-0">
            <img
              src={getLeftPortraitSrc(state.branding)}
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
                src={getCenterEmblemSrc(state.branding)}
                alt="Punjab Emblem"
                referrerPolicy="no-referrer"
                className="max-w-full max-h-full object-contain"
              />
            </div>
          </div>
          <div className="w-[1.42in] h-[1.42in] rounded-full overflow-hidden border-4 border-white shadow-md shrink-0">
            <img
              src={getRightPortraitSrc(state.branding)}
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
          <div className="text-[35pt] font-black text-[#0f172a] leading-[1.15] mt-[0.06in] uppercase">
            {state.reportTitle}
          </div>
        </div>

        <div className="w-[74%] h-[0.15in] rounded-full bg-[#475569]" />

        <div className="text-[30pt] font-black text-[#0f172a] pb-[0.1in] tabular-nums">
          {dotDate}
        </div>
      </div>

      {/* Print Slide 2 */}
      <div className="print-slide-page flex flex-col px-[0.45in] py-[0.42in] bg-white">
        <div className="absolute top-0 left-0 right-0 h-[0.08in] bg-[#047857]" />
        <div className="absolute bottom-0 left-0 right-0 h-[0.06in] bg-[#047857]" />

        <div className="text-center mb-[0.45in]">
          <div className="text-[36pt] font-black text-[#064e3b] leading-none">
            Daily Report
          </div>
          <div className="w-[1.25in] h-[0.06in] bg-[#059669] rounded-full mx-auto mt-[0.14in]" />
          <div className="text-[13pt] font-bold text-[#64748b] mt-[0.1in] uppercase">
            {state.departmentName} — {state.reportTitle}
          </div>
        </div>

        <div className="flex-1 flex items-center">
          <table className="w-full border-collapse border-2 border-[#065f46]">
            <thead>
              <tr className="bg-[#065f46] text-white">
                <th className="w-[24%] py-[0.24in] px-[0.14in] text-[16pt] font-extrabold border border-[#047857] text-center">
                  Name of LG
                </th>
                <th className="w-[21%] py-[0.24in] px-[0.14in] text-[15pt] font-extrabold border border-[#047857] text-center">
                  {state.prevYearLabel}
                </th>
                <th className="w-[21%] py-[0.24in] px-[0.14in] text-[15pt] font-extrabold border border-[#047857] text-center">
                  {state.currYearLabel}
                </th>
                <th className="w-[17%] py-[0.24in] px-[0.14in] text-[16pt] font-extrabold border border-[#047857] text-center">
                  Today
                  <br />
                  <span className="text-[#a7f3d0] text-[14pt] tabular-nums">
                    {dotDate}
                  </span>
                </th>
                <th className="w-[17%] py-[0.24in] px-[0.14in] text-[17pt] font-extrabold border border-[#047857] bg-[#064e3b] text-center">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="bg-[#f8fafc] text-[#0f172a]">
                <td className="py-[0.42in] px-[0.14in] text-[18pt] font-extrabold border border-[#065f46] text-center">
                  {state.lgName}
                </td>
                <td className="py-[0.42in] px-[0.14in] text-[24pt] font-extrabold border border-[#065f46] text-center tabular-nums">
                  {state.prevYearVal}
                </td>
                <td className="py-[0.42in] px-[0.14in] text-[24pt] font-extrabold border border-[#065f46] text-center tabular-nums">
                  {state.currYearVal}
                </td>
                <td className="py-[0.42in] px-[0.14in] text-[28pt] font-black border border-[#065f46] bg-[#d1fae5] text-[#065f46] text-center tabular-nums">
                  {todayCount}
                </td>
                <td className="py-[0.42in] px-[0.14in] text-[28pt] font-black border border-[#065f46] bg-[#fef3c7] text-[#0f172a] text-center tabular-nums">
                  {grandTotal}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Print Slides 3+ */}
      {Array.from({ length: photoSlides }).map((_, s) => {
        const chunk = photos.slice(s * spec.perSlide, (s + 1) * spec.perSlide);
        return (
          <div key={s} className="print-slide-page p-[0.2in] bg-white">
            <div
              className="w-full h-full grid gap-[0.12in]"
              style={{
                gridTemplateColumns: `repeat(${spec.cols}, minmax(0, 1fr))`,
                gridTemplateRows: `repeat(${spec.rows}, minmax(0, 1fr))`,
              }}
            >
              {chunk.map((p) => (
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
        );
      })}
    </div>
  );
};
