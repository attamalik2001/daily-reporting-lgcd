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

interface TehsilSlideCanvasProps {
  slideIndex: number;
  state: TehsilReportState;
  branding: BrandingAssets;
  photosMap: TehsilPhotosMap;
}

export const TehsilSlideCanvas: React.FC<TehsilSlideCanvasProps> = ({
  slideIndex,
  state,
  branding,
  photosMap,
}) => {
  const dotDate = formatIsoToDotDate(state.reportDateIso);
  const summary = computeTehsilSummary(state.tehsils, photosMap);

  if (slideIndex === 0) {
    return (
      <div className="relative w-[1280px] h-[720px] bg-white overflow-hidden flex flex-col items-center justify-between px-14 py-9 select-none">
        <div className="absolute top-0 left-0 right-0 h-2.5 bg-gradient-to-r from-emerald-800 via-emerald-500 to-emerald-800" />
        <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-800 via-amber-400 to-emerald-800" />

        <div className="w-full flex items-start justify-between pt-2">
          <div className="w-[178px] h-[178px] rounded-full overflow-hidden bg-white border-[5px] border-white shadow-[0_14px_30px_rgba(15,23,42,0.22)] shrink-0">
            <img
              src={getLeftPortraitSrc(branding)}
              alt="Left Portrait"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="flex-1 flex flex-col items-center justify-center pt-4 px-6 text-center">
            <div className="text-[42px] font-black tracking-wide text-emerald-700 uppercase leading-tight">
              {state.initiativeHeader}
            </div>
            <div className="mt-3 w-[196px] h-[174px] flex items-center justify-center">
              <img
                src={getCenterEmblemSrc(branding)}
                alt="Government of Punjab Emblem"
                referrerPolicy="no-referrer"
                className="max-w-full max-h-full object-contain"
              />
            </div>
          </div>

          <div className="w-[178px] h-[178px] rounded-full overflow-hidden bg-white border-[5px] border-white shadow-[0_14px_30px_rgba(15,23,42,0.22)] shrink-0">
            <img
              src={getRightPortraitSrc(branding)}
              alt="Right Portrait"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="w-full flex flex-col items-center text-center -mt-2">
          <div className="text-[36px] font-extrabold tracking-wide text-emerald-800 uppercase leading-snug">
            {state.departmentName}
          </div>
          <div className="text-[44px] font-black tracking-tight text-slate-900 uppercase leading-tight mt-2">
            {state.reportTitle}
          </div>
        </div>

        <div className="w-[74%] h-[20px] rounded-full bg-gradient-to-r from-slate-500 via-slate-600 to-slate-500 shadow-[0_10px_22px_rgba(15,23,42,0.35)] my-2" />

        <div className="pb-3 text-center">
          <div className="text-[44px] font-black tracking-wider text-slate-900 leading-none tabular-nums">
            {dotDate}
          </div>
        </div>
      </div>
    );
  }

  if (slideIndex === 1) {
    return (
      <div className="relative w-[1280px] h-[720px] bg-white overflow-hidden flex flex-col px-12 py-9 select-none">
        <div className="absolute top-0 left-0 right-0 h-2.5 bg-gradient-to-r from-emerald-800 via-emerald-500 to-emerald-800" />
        <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-800 via-amber-400 to-emerald-800" />

        <div className="text-center mt-1 mb-6">
          <h2 className="text-[44px] font-black tracking-tight text-emerald-900 leading-none">
            Tehsil-Wise Daily Report
          </h2>
          <div className="w-36 h-1.5 bg-emerald-600 rounded-full mx-auto mt-3" />
          <p className="text-[17px] font-semibold text-slate-500 mt-2.5 uppercase tracking-wider">
            {state.departmentName} — {state.reportTitle}
          </p>
        </div>

        <div className="flex-1 flex items-center justify-center pb-4">
          <table className="w-full border-collapse shadow-xl rounded-2xl overflow-hidden border-2 border-emerald-800">
            <thead>
              <tr className="bg-emerald-800 text-white">
                <th className="w-[7%] py-4 px-3 text-[18px] font-extrabold text-center border-r border-emerald-700">
                  Sr.
                </th>
                <th className="w-[26%] py-4 px-5 text-[20px] font-extrabold text-left border-r border-emerald-700">
                  Name of Tehsil
                </th>
                <th className="w-[18%] py-4 px-3 text-[17px] font-extrabold text-center border-r border-emerald-700 leading-snug">
                  {state.prevYearLabel}
                </th>
                <th className="w-[18%] py-4 px-3 text-[17px] font-extrabold text-center border-r border-emerald-700 leading-snug">
                  {state.currYearLabel}
                </th>
                <th className="w-[15%] py-4 px-3 text-[18px] font-extrabold text-center border-r border-emerald-700 leading-snug">
                  Today
                  <br />
                  <span className="text-emerald-200 font-bold text-[16px] tabular-nums">
                    {dotDate}
                  </span>
                </th>
                <th className="w-[16%] py-4 px-3 text-[20px] font-extrabold text-center bg-emerald-900">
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
                      ? 'bg-white text-slate-900'
                      : 'bg-slate-50 text-slate-900'
                  }
                >
                  <td className="py-4 px-3 text-[20px] font-bold text-center text-slate-500 border-t border-r border-emerald-800/20 tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="py-4 px-5 text-[22px] font-extrabold text-left border-t border-r border-emerald-800/20">
                    Tehsil {row.name}
                  </td>
                  <td className="py-4 px-3 text-[24px] font-extrabold text-center border-t border-r border-emerald-800/20 tabular-nums">
                    {row.prevYearVal.toLocaleString()}
                  </td>
                  <td className="py-4 px-3 text-[24px] font-extrabold text-center border-t border-r border-emerald-800/20 tabular-nums">
                    {row.currYearVal.toLocaleString()}
                  </td>
                  <td className="py-4 px-3 text-[26px] font-black text-center text-emerald-800 bg-emerald-50/90 border-t border-r border-emerald-800/20 tabular-nums">
                    {row.effectiveTodayVal.toLocaleString()}
                  </td>
                  <td className="py-4 px-3 text-[26px] font-black text-center text-slate-900 bg-amber-50/90 border-t border-emerald-800/20 tabular-nums">
                    {row.total.toLocaleString()}
                  </td>
                </tr>
              ))}
              <tr className="bg-emerald-900 text-white">
                <td className="py-5 px-3 text-[20px] font-black text-center border-t-2 border-emerald-950" />
                <td className="py-5 px-5 text-[24px] font-black text-left border-t-2 border-r border-emerald-700">
                  District Jhang Total
                </td>
                <td className="py-5 px-3 text-[26px] font-black text-center border-t-2 border-r border-emerald-700 tabular-nums">
                  {summary.districtPrevYear.toLocaleString()}
                </td>
                <td className="py-5 px-3 text-[26px] font-black text-center border-t-2 border-r border-emerald-700 tabular-nums">
                  {summary.districtCurrYear.toLocaleString()}
                </td>
                <td className="py-5 px-3 text-[28px] font-black text-center bg-emerald-700 border-t-2 border-r border-emerald-600 tabular-nums">
                  {summary.districtToday.toLocaleString()}
                </td>
                <td className="py-5 px-3 text-[30px] font-black text-center bg-amber-300 text-slate-950 border-t-2 border-emerald-950 tabular-nums">
                  {summary.districtGrandTotal.toLocaleString()}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Slides 3+: Tehsil-Wise Photo Slides
  const photoSlides = buildTehsilPhotoSlides(
    state.tehsils,
    photosMap,
    state.gridLayout
  );
  const desc = photoSlides[slideIndex - 2];
  const spec = GRID_SPECS[state.gridLayout] || GRID_SPECS['4x2'];
  const fitClass =
    state.fitMode === 'cover'
      ? 'object-cover w-full h-full'
      : 'object-contain max-w-full max-h-full';

  if (!desc) {
    return <div className="w-[1280px] h-[720px] bg-white" />;
  }

  return (
    <div className="relative w-[1280px] h-[720px] bg-white overflow-hidden flex flex-col select-none">
      {/* Tehsil Header Strip */}
      <div className="h-[68px] bg-emerald-800 text-white px-7 flex items-center justify-between shrink-0">
        <div className="text-[22px] font-black tracking-wide uppercase">
          Tehsil {desc.tehsilName} — Daily Pictures ({desc.startIndex}–
          {desc.endIndex} of {desc.totalTehsilPhotos})
        </div>
        <div className="text-[19px] font-extrabold text-amber-300 tabular-nums">
          {dotDate}
          {desc.tehsilTotalPages > 1
            ? ` · Page ${desc.tehsilPageIndex + 1}/${desc.tehsilTotalPages}`
            : ''}
        </div>
      </div>

      {/* Photo Grid */}
      <div className="flex-1 p-5 overflow-hidden">
        <div
          className="w-full h-full grid gap-3"
          style={{
            gridTemplateColumns: `repeat(${spec.cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${spec.rows}, minmax(0, 1fr))`,
          }}
        >
          {desc.photos.map((photo) => (
            <div
              key={photo.id}
              className="w-full h-full flex items-center justify-center bg-slate-50/70 rounded-lg overflow-hidden border border-slate-200/80 p-1"
            >
              <img
                src={photo.dataUrl}
                alt={photo.name}
                referrerPolicy="no-referrer"
                className={`${fitClass} rounded`}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
