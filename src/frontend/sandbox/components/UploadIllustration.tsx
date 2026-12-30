import { FileText, Upload } from 'lucide-react';

export function UploadIllustration() {
  return (
    <div aria-hidden="true" className="relative mb-5 grid h-21 w-36 place-items-center">
      <div className="absolute h-18 w-29 rounded-[50%] bg-vega-pink/15" />
      <div className="absolute h-15 w-12 -translate-x-3 -rotate-15 rounded-lg border-2 border-vega-pink bg-white" />
      <div className="relative rotate-8 rounded-lg bg-white">
        <FileText size={66} strokeWidth={1.2} className="text-vega-dark-blue" />
      </div>
      <div className="absolute right-7 bottom-0 rounded-full border-3 border-white bg-vega-red p-2 text-white">
        <Upload size={19} strokeWidth={2.4} />
      </div>
      <span className="absolute top-0 right-3 text-xl text-vega-red">✦</span>
      <span className="absolute bottom-2 left-2 text-vega-pink">✦</span>
    </div>
  );
}
