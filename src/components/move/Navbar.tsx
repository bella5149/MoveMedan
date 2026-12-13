'use client'

import React from 'react'
import type { MoveUser, MoveView } from './types'

interface NavbarProps {
  activeView: MoveView
  onNavigate: (view: MoveView) => void
  user: MoveUser | null
  onLogout: () => void
}

const NAV_ITEMS: { id: MoveView; label: string; matchViews?: MoveView[] }[] = [
  { id: 'home', label: 'Beranda' },
  { id: 'learning', label: 'Mobility Learning', matchViews: ['learning', 'lesson-detail'] },
  { id: 'routes', label: 'Rute & Halte', matchViews: ['routes', 'route-detail'] },
  { id: 'calculator', label: 'Kalkulator Karbon' },
  { id: 'challenges', label: 'Mobility Challenge' },
]

export function Navbar({ activeView, onNavigate, user, onLogout }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[#e2e8df] bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="flex items-center gap-2.5 text-left"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#176b4d] text-sm font-bold text-white">
            M
          </span>
          <span className="text-lg font-extrabold tracking-tight text-[#176b4d]">MoveMedan</span>
        </button>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Navigasi utama">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.id === activeView || (item.matchViews ? item.matchViews.includes(activeView) : false)
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`text-sm transition-colors ${
                  isActive
                    ? 'font-bold text-[#176b4d]'
                    : 'font-medium text-[#4a5568] hover:text-[#176b4d]'
                }`}
              >
                {item.label}
              </button>
            )
          })}
        </nav>

        <div className="flex items-center gap-2.5">
          {user ? (
            <>
              <button
                type="button"
                onClick={() => onNavigate('achievements')}
                className="inline-flex items-center gap-2 rounded-full border border-[#cce0d6] bg-[#eef7f2] px-3.5 py-1.5 text-xs font-semibold text-[#176b4d] hover:bg-[#dff0e7]"
              >
                <span className="h-2 w-2 rounded-full bg-[#176b4d]" />
                <span>{user.name || user.email || 'Pengguna'}</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                className="rounded-lg border border-[#d6dfd8] px-3 py-1.5 text-xs font-semibold text-[#334155] hover:bg-[#f4f7f5]"
              >
                Keluar
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onNavigate('login')}
                className="rounded-lg px-3.5 py-1.5 text-sm font-semibold text-[#1e293b] hover:bg-[#f1f5f2]"
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => onNavigate('register')}
                className="rounded-lg bg-[#176b4d] px-4 py-1.5 text-sm font-semibold text-white hover:bg-[#12563e]"
              >
                Daftar
              </button>
            </>
          )}
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto border-t border-[#edf2eb] bg-[#fafcf9] px-4 py-2 md:hidden">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.id === activeView || (item.matchViews ? item.matchViews.includes(activeView) : false)
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onNavigate(item.id)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                isActive ? 'bg-[#176b4d] text-white' : 'border border-[#e2e8df] bg-white text-[#475569]'
              }`}
            >
              {item.label}
            </button>
          )
        })}
      </div>
    </header>
  )
}
