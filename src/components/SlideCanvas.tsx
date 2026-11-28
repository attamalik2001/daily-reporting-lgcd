import React from 'react';
import { GRID_SPECS, PhotoItem, ReportState } from '../types/report';
import {
  getCenterEmblemSrc,
  getLeftPortraitSrc,
  getRightPortraitSrc,
} from '../utils/assets';
import { formatIsoToDotDate } from '../utils/dateHelpers';

interface SlideCanvasProps {
  slideIndex: number;
  state: ReportState;
  photos: PhotoItem[];
  todayCount: number;
  grandTotal: number;
}

export const SlideCanvas: React.FC<SlideCanvasProps> = ({
  slideIndex,
  state,
  photos,
  todayCount,
  grandTotal,
}) => {
  const dotDate = formatIsoToDotDate(state.reportDateIso);

  if (slideIndex === 0) {
    return (
      <div className="relative w-[1280px] h-[720px] bg-white overflow-hidden flex flex-col items-center justify-between px-14 py-9 select-none">
        <div className="absolute top-0 left-0 right-0 h-2.5 bg-gradient-to-r from-emerald-800 via-emerald-500 to-emerald-800" />
        <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-800 via-amber-400 to-emerald-800" />

        <div className="w-full flex items-start justify-between pt-2">
          <div className="w-[178px] h-[178px] rounded-full overflow-hidden bg-white border-[5px] border-white shadow-[0_14px_30px_rgba(15,23,42,0.22)] shrink-0">
            <img
              src={getLeftPortraitSrc(state.branding)}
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
                src={getCenterEmblemSrc(state.branding)}
                alt="Government of Punjab Emblem"
                referrerPolicy="no-referrer"
                className="max-w-full max-h-full object-contain"
              />
            </div>
          </div>

          <div className="w-[178px] h-[178px] rounded-full overflow-hidden bg-white border-[5px] border-white shadow-[0_14px_30px_rgba(15,23,42,0.22)] shrink-0">
            <img
              src={getRightPortraitSrc(state.branding)}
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
          <div className="text-[52px] font-black tracking-tight text-slate-900 uppercase leading-tight mt-2">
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
      <div className="relative w-[1280px] h-[720px] bg-white overflow-hidden flex flex-col px-14 py-12 select-none">
        <div className="absolute top-0 left-0 right-0 h-2.5 bg-gradient-to-r from-emerald-800 via-emerald-500 to-emerald-800" />
        <div className="absolute bottom-0 left-0 right-0 h-2 bg-gradient-to-r from-emerald-800 via-amber-400 to-emerald-800" />

        <div className="text-center mt-2 mb-12">
          <h2 className="text-[54px] font-black tracking-tight text-emerald-900 leading-none">
            Daily Report
          </h2>
          <div className="w-36 h-1.5 bg-emerald-600 rounded-full mx-auto mt-4" />
          <p className="text-[20px] font-semibold text-slate-500 mt-3 uppercase tracking-wider">
            {state.departmentName} — {state.reportTitle}
          </p>
        </div>

        <div className="flex-1 flex items-center justify-center pb-10">
          <table className="w-full border-collapse shadow-xl rounded-2xl overflow-hidden border-2 border-emerald-800">
            <thead>
              <tr className="bg-emerald-800 text-white">
                <th className="w-[24%] py-7 px-5 text-[24px] font-extrabold text-center border-r border-emerald-700 leading-snug">
                  Name of LG
                </th>
                <th className="w-[21%] py-7 px-5 text-[22px] font-extrabold text-center border-r border-emerald-700 leading-snug">
                  {state.prevYearLabel}
                </th>
                <th className="w-[21%] py-7 px-5 text-[22px] font-extrabold text-center border-r border-emerald-700 leading-snug">
                  {state.currYearLabel}
                </th>
                <th className="w-[17%] py-7 px-5 text-[24px] font-extrabold text-center border-r border-emerald-700 leading-snug">
                  Today
                  <br />
                  <span className="text-emerald-200 font-bold text-[21px] tabular-nums">
                    {dotDate}
                  </span>
                </th>
                <th className="w-[17%] py-7 px-5 text-[25px] font-extrabold text-center leading-snug bg-emerald-900">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              <tr className="bg-slate-50 text-slate-900">
                <td className="py-12 px-5 text-[26px] font-extrabold text-center border-r-2 border-emerald-800/20 leading-snug">
                  {state.lgName}
                </td>
                <td className="py-12 px-5 text-[36px] font-extrabold text-center border-r-2 border-emerald-800/20 tabular-nums">
                  {state.prevYearVal}
                </td>
                <td className="py-12 px-5 text-[36px] font-extrabold text-center border-r-2 border-emerald-800/20 tabular-nums">
                  {state.currYearVal}
                </td>
                <td className="py-12 px-5 text-[40px] font-black text-center text-emerald-800 bg-emerald-100/75 border-r-2 border-emerald-800/20 tabular-nums">
                  {todayCount}
                </td>
                <td className="py-12 px-5 text-[40px] font-black text-center text-slate-900 bg-amber-50 tabular-nums">
                  {grandTotal}
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  const spec = GRID_SPECS[state.gridLayout] || GRID_SPECS['4x2'];
  const photoSlideIdx = slideIndex - 2;
  const start = photoSlideIdx * spec.perSlide;
  const chunk = photos.slice(start, start + spec.perSlide);
  const fitClass =
    state.fitMode === 'cover'
      ? 'object-cover w-full h-full'
      : 'object-contain max-w-full max-h-full';

  return (
    <div className="relative w-[1280px] h-[720px] bg-white overflow-hidden p-5 select-none">
      <div
        className="w-full h-full grid gap-3"
        style={{
          gridTemplateColumns: `repeat(${spec.cols}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${spec.rows}, minmax(0, 1fr))`,
        }}
      >
        {chunk.map((photo) => (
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
  );
};
