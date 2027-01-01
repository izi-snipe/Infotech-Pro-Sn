import React, { useState } from 'react';
import { Image as ImageIcon, Check, ChevronDown } from 'lucide-react';
import { CMS_MEDIA_LIBRARY, resolveCmsImage } from '../../lib/cmsConfig';

interface CmsMediaPickerProps {
  label: string;
  value: string;
  onChange: (nextVal: string) => void;
  isDark: boolean;
  inputClassName: string;
  headingClassName: string;
  mutedClassName: string;
  subSurfaceClassName: string;
}

export default function CmsMediaPicker({
  label,
  value,
  onChange,
  isDark,
  inputClassName,
  headingClassName,
  mutedClassName,
  subSurfaceClassName,
}: CmsMediaPickerProps) {
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const resolvedSrc = resolveCmsImage(value, '');

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <label className={`block text-xs font-semibold ${headingClassName}`}>{label}</label>
        <button
          type="button"
          onClick={() => setGalleryOpen((prev) => !prev)}
          className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${subSurfaceClassName} ${headingClassName}`}
        >
          <ImageIcon size={13} />
          <span>Galerie ({CMS_MEDIA_LIBRARY.length})</span>
          <ChevronDown
            size={12}
            className={`transition-transform ${galleryOpen ? 'rotate-180' : ''}`}
          />
        </button>
      </div>

      <div className="flex items-center gap-3">
        <input
          type="text"
          value={value}
          onChange={(e) => {
            setImgError(false);
            onChange(e.target.value);
          }}
          placeholder="asset:starlink ou https://..."
          className={`flex-1 min-w-0 px-3.5 py-2.5 text-sm border rounded-xl focus:ring-2 focus:ring-sky-400/40 focus:border-sky-400 outline-none transition-all ${inputClassName}`}
        />

        <div
          className={`w-16 h-10 rounded-lg border flex items-center justify-center shrink-0 overflow-hidden ${
            isDark ? 'border-white/15 bg-slate-900/80' : 'border-slate-200 bg-slate-100'
          }`}
        >
          {resolvedSrc && !imgError ? (
            <img
              src={resolvedSrc}
              alt={label}
              referrerPolicy="no-referrer"
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <ImageIcon size={15} className={mutedClassName} />
          )}
        </div>
      </div>

      {galleryOpen && (
        <div
          className={`p-3 rounded-xl border grid grid-cols-2 sm:grid-cols-4 gap-2.5 ${
            isDark ? 'bg-white/[0.03] border-white/12' : 'bg-slate-50/90 border-slate-200'
          }`}
        >
          {CMS_MEDIA_LIBRARY.map((asset) => {
            const isSelected = value === asset.id;
            return (
              <button
                key={asset.id}
                type="button"
                onClick={() => {
                  setImgError(false);
                  onChange(asset.id);
                  setGalleryOpen(false);
                }}
                className={`group relative text-left rounded-lg overflow-hidden border transition-all cursor-pointer ${
                  isSelected
                    ? 'border-sky-500 ring-2 ring-sky-500/30'
                    : isDark
                      ? 'border-white/12 hover:border-white/30'
                      : 'border-slate-200 hover:border-slate-400'
                }`}
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-slate-900">
                  <img
                    src={asset.src}
                    alt={asset.label}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-1.5 flex items-center justify-between gap-1">
                  <span className={`text-[11px] font-medium truncate ${headingClassName}`}>
                    {asset.label}
                  </span>
                  {isSelected && <Check size={12} className="text-sky-500 shrink-0" />}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
