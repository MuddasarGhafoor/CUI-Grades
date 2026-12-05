"use client";

export type SegmentedOption<T extends string> = {
  value: T;
  label: string;
  /** Tooltip on hover. */
  hint?: string;
};

type SegmentedProps<T extends string> = {
  value: T;
  options: SegmentedOption<T>[];
  onChange: (value: T) => void;
  /** Names the group for screen readers. Pass one of these two. */
  ariaLabel?: string;
  ariaLabelledBy?: string;
};

/** A small two- or three-way switch: pressed buttons in one pill. The active one is violet. */
export function Segmented<T extends string>({ value, options, onChange, ariaLabel, ariaLabelledBy }: SegmentedProps<T>) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className="inline-flex shrink-0 rounded-lg border border-line bg-surface-2/50 p-0.5"
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            title={option.hint}
            onClick={() => onChange(option.value)}
            className={`h-7 rounded-md px-3 text-[13px] font-medium transition-colors ${
              active ? "bg-surface text-tone-violet shadow-[inset_0_0_0_1px_var(--line-strong)]" : "text-muted hover:text-fg"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
