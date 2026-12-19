import type { CSSProperties } from 'react'
import type { ThemeName } from './index'

export interface ReverseCardBackStyle {
  bg: string
  border: string
  pattern?: string
  extra?: CSSProperties
}

export const reverseCardBackStyles: Record<ThemeName, ReverseCardBackStyle> = {
  classic: {
    bg: 'bg-gray-800',
    border: 'border-2 border-black',
    pattern: 'bg-[repeating-linear-gradient(45deg,transparent,transparent_4px,rgba(255,255,255,0.04)_4px,rgba(255,255,255,0.04)_8px)]',
  },
  royal: {
    bg: 'bg-gradient-to-br from-[#2a1f14] via-[#3d2b1a] to-[#1a1308]',
    border: 'border-2 border-[#d4a017]',
    extra: {
      boxShadow: '0 4px 16px rgba(0,0,0,0.5), inset 0 1px 0 rgba(212, 160, 23, 0.25)',
    },
  },
  neon: {
    bg: 'bg-[#0a0a0f]',
    border: 'border-2 border-[#00d4ff]',
    extra: {
      boxShadow: '0 0 20px rgba(0, 212, 255, 0.4), inset 0 0 24px rgba(0, 212, 255, 0.08)',
    },
  },
  minimal: {
    bg: 'bg-gradient-to-br from-slate-600 to-slate-800',
    border: 'border border-slate-500/50',
  },
  arcade: {
    bg: 'bg-gradient-to-br from-[#3d3020] via-[#2c2416] to-[#1a150d]',
    border: 'border-2 border-[#c9a227]',
    extra: {
      boxShadow: '0 4px 14px rgba(0,0,0,0.5), inset 0 1px 0 rgba(201, 162, 39, 0.2)',
    },
  },
  folk: {
    bg: 'bg-gradient-to-br from-[#4a3728] via-[#3d2e22] to-[#2a1f18]',
    border: 'border-2 border-[#D99E32]',
    extra: {
      boxShadow: '0 4px 12px rgba(0,0,0,0.4), inset 0 1px 0 rgba(217, 158, 50, 0.15)',
    },
  },
  casino: {
    bg: 'bg-gradient-to-br from-[#0a2a0a] via-[#051a05] to-[#031003]',
    border: 'border-2 border-[#c99200]',
    extra: {
      boxShadow: '0 4px 18px rgba(0,0,0,0.6), inset 0 0 30px rgba(201, 146, 0, 0.06)',
    },
  },
}

export const reverseCardLogoFilter: Record<ThemeName, string> = {
  classic: 'brightness(0) invert(1) opacity(0.5)',
  royal:
    'brightness(0) saturate(100%) invert(68%) sepia(63%) saturate(487%) hue-rotate(8deg) brightness(97%) contrast(89%)',
  neon:
    'brightness(0) saturate(100%) invert(82%) sepia(31%) saturate(1037%) hue-rotate(152deg) brightness(101%) contrast(101%)',
  minimal: 'brightness(0) invert(1) opacity(0.4)',
  arcade:
    'brightness(0) saturate(100%) invert(72%) sepia(42%) saturate(600%) hue-rotate(5deg) brightness(95%) contrast(88%)',
  folk:
    'brightness(0) saturate(100%) invert(65%) sepia(45%) saturate(500%) hue-rotate(15deg) brightness(95%) contrast(90%)',
  casino:
    'brightness(0) saturate(100%) invert(70%) sepia(55%) saturate(600%) hue-rotate(5deg) brightness(98%) contrast(92%)',
}

