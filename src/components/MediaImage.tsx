import { useState } from 'react';
import { Activity, Microscope, ShieldCheck, Stethoscope } from 'lucide-react';

interface MediaImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackLabel?: string;
  fallbackVariant?: 'imaging' | 'lab' | 'sterile' | 'monitor';
}

export function MediaImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackLabel,
  fallbackVariant = 'monitor',
}: MediaImageProps) {
  const [errored, setErrored] = useState(false);

  if (!src || errored) {
    const Icon =
      fallbackVariant === 'lab'
        ? Microscope
        : fallbackVariant === 'sterile'
          ? ShieldCheck
          : fallbackVariant === 'imaging'
            ? Activity
            : Stethoscope;

    return (
      <div
        role="img"
        aria-label={alt}
        className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#F1F5FA] via-[#E8EFF8] to-[#ECF6F1] text-[#0B1F3A] p-6 select-none"
      >
        <div className="relative flex flex-col items-center text-center gap-3 max-w-[220px]">
          <div className="w-12 h-12 rounded-lg bg-white border border-slate-200/80 flex items-center justify-center text-[#0D5CB6]">
            <Icon className="w-6 h-6" strokeWidth={1.6} />
          </div>
          {fallbackLabel && (
            <span className="text-xs font-medium text-slate-600 leading-snug line-clamp-2">
              {fallbackLabel}
            </span>
          )}
        </div>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
    />
  );
}
