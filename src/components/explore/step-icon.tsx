import {
  ArrowUp,
  CornerUpLeft,
  CornerUpRight,
  Flag,
  Merge,
  MoveUpLeft,
  MoveUpRight,
  Navigation,
  RotateCw,
  Ship,
  Undo2,
  type LucideIcon,
} from "lucide-react";
import type { StepKind } from "@/types/directions";

const icons: Record<StepKind, LucideIcon> = {
  start: Navigation,
  arrive: Flag,
  straight: ArrowUp,
  "slight-left": MoveUpLeft,
  left: CornerUpLeft,
  "sharp-left": CornerUpLeft,
  "slight-right": MoveUpRight,
  right: CornerUpRight,
  "sharp-right": CornerUpRight,
  "u-turn": Undo2,
  roundabout: RotateCw,
  merge: Merge,
  ferry: Ship,
};

export function StepIcon({ kind }: { kind: StepKind }) {
  const Icon = icons[kind];
  return <Icon className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden />;
}
