import { Select } from "./select";

type CreditSelectProps = {
  label: string;
  value: number;
  max: number;
  /** Stops a subject from ending up with 0 theory and 0 lab credits. */
  disableZero?: boolean;
  onChange: (value: number) => void;
  /** Width of the select. Defaults to a compact fixed width. */
  className?: string;
};

const creditLabel = (n: number) => `${n} ${n === 1 ? "Credit" : "Credits"}`;

export function CreditSelect({ label, value, max, disableZero, onChange, className = "w-28" }: CreditSelectProps) {
  return (
    <Select
      label={label}
      value={value}
      onChange={onChange}
      className={className}
      options={Array.from({ length: max + 1 }, (_, n) => ({
        value: n,
        label: creditLabel(n),
        disabled: n === 0 && disableZero,
      }))}
    />
  );
}
