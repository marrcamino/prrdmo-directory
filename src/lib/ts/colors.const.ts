import type { PositionKey, SexKey } from "../ts/constant";

export const POSITION_TYPE_COLOR: Record<PositionKey, string> = {
  1: "bg-green-500/80",
  2: "bg-yellow-500/80",
  3: "bg-red-500/80",
  4: "bg-blue-500/80",
};

export const SEX_TYPE_COLOR: Record<SexKey, string> = {
  1: "text-blue-600",
  2: "text-pink-600",
};
