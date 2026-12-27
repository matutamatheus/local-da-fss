'use client'

import { useEffect, useState } from 'react'
import { COUNTRIES, splitE164, toE164 } from '@/lib/phone'

interface PhoneInputProps {
  label?: string
  value?: string
  onChange: (e164: string) => void
  required?: boolean
  placeholder?: string
  id?: string
}

/**
 * Campo de telefone/WhatsApp com seletor de país (DDI).
 * Emite o número em E.164 (ex.: "+351912345678") via onChange.
 */
export function PhoneInput({
  label,
  value = '',
  onChange,
  required,
  placeholder = 'Número com DDD',
  id,
}: PhoneInputProps) {
  const init = splitE164(value)
  const [dial, setDial] = useState(init.dial)
  const [local, setLocal] = useState(init.local)

  // Re-sincroniza quando o valor chega de fora (ex.: edição carregada do banco).
  useEffect(() => {
    if ((value ?? '') !== toE164(dial, local)) {
      const next = splitE164(value)
      setDial(next.dial)
      setLocal(next.local)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value])

  const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')

  function emit(nextDial: string, nextLocal: string) {
    onChange(toE164(nextDial, nextLocal))
  }

  return (
    <div className="w-full">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-sm font-medium text-[var(--gray-700)] mb-1"
        >
          {label}
        </label>
      )}
      <div className="flex gap-2">
        <select
          aria-label="Código do país"
          value={dial}
          onChange={(e) => {
            setDial(e.target.value)
            emit(e.target.value, local)
          }}
          className="shrink-0 px-2 py-2 border border-[var(--gray-300)] rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-[var(--primary)] transition-colors"
        >
          {COUNTRIES.map((c) => (
            <option key={c.iso} value={c.dial}>
              {c.flag} {c.dial}
            </option>
          ))}
        </select>
        <input
          id={inputId}
          type="tel"
          inputMode="numeric"
          autoComplete="tel-national"
          value={local}
          required={required}
          placeholder={placeholder}
          onChange={(e) => {
            setLocal(e.target.value)
            emit(dial, e.target.value)
          }}
          className="w-full px-3 py-2 border border-[var(--gray-300)] rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-300 focus:border-[var(--primary)] transition-colors"
        />
      </div>
    </div>
  )
}
