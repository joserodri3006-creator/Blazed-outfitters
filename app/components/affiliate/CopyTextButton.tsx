"use client";

type CopyTextButtonProps = {
  label: string;
  value: string;
  className?: string;
};

export default function CopyTextButton({ label, value, className = "" }: CopyTextButtonProps) {
  async function copy() {
    await navigator.clipboard.writeText(value);
  }

  return (
    <button onClick={copy} className={className} type="button" aria-label={label}>
      {value}
    </button>
  );
}
