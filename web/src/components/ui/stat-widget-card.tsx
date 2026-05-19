import type { ComponentChildren } from "preact";
import { twMerge } from "tailwind-merge";

/** Medium gunmetal widget — matches reference status cards */
export function StatWidgetCard({
  children,
  className,
  title,
}: {
  children: ComponentChildren;
  className?: string;
  title?: string;
}) {
  return (
    <div
      className={twMerge(
        "relative isolate flex shrink-0 flex-col items-center justify-center overflow-hidden rounded-lg border border-white/[0.07] bg-[#343841] p-0.5",
        className,
      )}
      title={title}
    >
      {children}
    </div>
  );
}
