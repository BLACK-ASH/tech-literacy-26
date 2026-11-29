import type { ReactNode } from "react";

export function EventFact({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="detail-fact">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}

export function instructionSteps(instructions: string) {
  return instructions
    .split(/,\s+/)
    .map((step) => step.charAt(0).toUpperCase() + step.slice(1));
}
