import type { ReactNode } from "react";

/**
 * A numbered list of page sections (01, 02, ...), one rule between items. The numbers come from
 * the list itself, so an item that is left out does not leave a gap.
 */
export function LogList({ children }: { children: ReactNode }) {
  return <ol className="log">{children}</ol>;
}

export function LogItem({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li>
      <h2 className="text-heading font-semibold">{title}</h2>
      {children}
    </li>
  );
}
