'use client'

import React from 'react'
import type { MoveView } from './types'

interface FooterProps {
  onNavigate: (view: MoveView) => void
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="mt-16 border-t border-[#e2e8df] bg-white">
      <div className="mx-auto flex max-w-6xl flex-col justify-between gap-6 px-4 py-8 sm:flex-row sm:items-center sm:px-6">
        <div>
          <div className="text-base font-extrabold text-[#176b4d]">MoveMedan</div>
          <p className="mt-1 text-xs text-[#64748b]">Move Smarter, Make Medan Greener.</p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#475569]">
          <button
            type="button"
            onClick={() => onNavigate('achievements')}
            className="hover:text-[#176b4d]"
          >
            Poin &amp; Pencapaian
          </button>
          <button
            type="button"
            onClick={() => onNavigate('evaluation')}
            className="hover:text-[#176b4d]"
          >
            Evaluasi &amp; Dampak
          </button>
          <span className="text-[#64748b]">Medan, Sumatera Utara</span>
        </div>
      </div>
    </footer>
  )
}
