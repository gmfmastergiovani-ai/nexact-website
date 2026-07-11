import type { SVGProps } from "react";

import type { LandingIconName } from "@/data/landing";

type LineIconProps = SVGProps<SVGSVGElement> & {
  name: LandingIconName;
};

const paths: Record<LandingIconName, React.ReactNode> = {
  shield: (
    <path d="M12 3 5 6v5c0 4.6 2.8 8 7 10 4.2-2 7-5.4 7-10V6l-7-3Zm-3 9 2 2 4-4" />
  ),
  layers: <path d="m12 3 9 5-9 5-9-5 9-5Zm-7 9 7 4 7-4M5 16l7 4 7-4" />,
  spark: (
    <path d="m12 3 1.4 4.1 4.1 1.4-4.1 1.4L12 14l-1.4-4.1-4.1-1.4 4.1-1.4L12 3Zm6 11 .8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8L18 14Z" />
  ),
  bolt: <path d="m13 2-8 12h6l-1 8 9-13h-6V2Z" />,
  message: (
    <path d="M20 15a4 4 0 0 1-4 4H8l-5 3 1.5-4A7.5 7.5 0 0 1 3 13V9a4 4 0 0 1 4-4h9a4 4 0 0 1 4 4v6Z" />
  ),
  refresh: (
    <path d="M20 7v5h-5M4 17v-5h5m9.5-2A7 7 0 0 0 6.2 6.4L4 9m16 6-2.2 2.6A7 7 0 0 1 5.5 14" />
  ),
  check: (
    <path d="M9 11 12 14 21 5M20 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h10" />
  ),
  search: <path d="m21 21-4.4-4.4M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z" />,
  chart: <path d="M4 20V10m6 10V4m6 16v-7m5 7H2" />,
  ruler: <path d="m4 17 13-13 3 3L7 20H4v-3Zm9-9 3 3m-8 2 2 2" />,
};

export function LineIcon({ name, ...props }: LineIconProps) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      vectorEffect="non-scaling-stroke"
      viewBox="0 0 24 24"
      {...props}
    >
      {paths[name]}
    </svg>
  );
}
