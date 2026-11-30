import {
  Drill,
  Disc,
  Disc3,
  Scissors,
  CircleDot,
  Wind,
  Hammer,
  Wrench,
  Cog,
  Zap,
  ShieldCheck,
} from "lucide-react";

const ICON_MAP = {
  Drill,
  Disc,
  Disc3,
  Scissors,
  CircleDot,
  Wind,
  Hammer,
  Wrench,
  Cog,
  Zap,
  ShieldCheck,
};

export default function CategoryIcon({ name, size = 24 }) {
  const IconComponent = ICON_MAP[name] || Wrench;
  return <IconComponent size={size} />;
}
