interface PostmarkStampProps {
  label?: string;
  dateText?: string;
  className?: string;
}

export function PostmarkStamp({
  label = 'DELIVERED',
  dateText = 'DEC 31 · 2027',
  className = '',
}: PostmarkStampProps) {
  return (
    <div
      className={`pointer-events-none select-none inline-flex items-center justify-center rounded-full border-2 border-dashed border-accent/75 bg-paper text-accent rotate-[-10deg] ${className}`}
      aria-hidden="true"
    >
      <div className="flex h-20 w-20 flex-col items-center justify-center rounded-full border border-accent/55 px-1 text-center leading-none">
        <span className="font-mono-meta text-[7px] font-semibold tracking-[0.2em] opacity-80">
          {label}
        </span>
        <span className="my-1 h-px w-11 bg-accent/45" />
        <span className="font-mono-meta text-[8.5px] font-semibold tracking-[0.06em]">
          {dateText}
        </span>
        <span className="my-1 h-px w-11 bg-accent/45" />
        <span className="font-display text-[8px] italic opacity-90">
          Future Mail
        </span>
      </div>
    </div>
  );
}
