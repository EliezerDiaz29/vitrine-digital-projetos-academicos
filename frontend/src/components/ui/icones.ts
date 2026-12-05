import { BookOpen, Briefcase, ChefHat, Cpu, FlaskConical, HeartPulse, Leaf, Palette, type LucideProps } from 'lucide-react'
import type { ComponentType } from 'react'

/** Ícones disponíveis para as áreas do conhecimento (campo "icone" da área). */
export const ICONES_AREA: Record<string, ComponentType<LucideProps>> = {
  Cpu,
  Briefcase,
  Palette,
  HeartPulse,
  ChefHat,
  Leaf,
  FlaskConical,
  BookOpen,
}
