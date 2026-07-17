import {
  Image,
  Shapes,
  Clapperboard,
  GalleryHorizontal,
  Printer,
  LayoutGrid,
  Sparkles,
  Camera,
  Video,
  type LucideIcon,
} from 'lucide-react'

export const ICON_MAP: Record<string, LucideIcon> = {
  Image,
  Shapes,
  Clapperboard,
  GalleryHorizontal,
  Printer,
  LayoutGrid,
  Sparkles,
  Camera,
  Video,
}

export function getIcon(name: string): LucideIcon {
  return ICON_MAP[name] ?? Image
}
