// Suporte a telefone/WhatsApp internacional (DDI) — não travar no Brasil.
// Números são guardados em formato E.164, ex.: "+351912345678".

export interface Country {
  iso: string
  name: string
  flag: string
  dial: string // com "+", ex.: "+55"
}

// Brasil e Portugal primeiro (campanhas atuais), depois os mais comuns.
export const COUNTRIES: Country[] = [
  { iso: 'BR', name: 'Brasil', flag: '🇧🇷', dial: '+55' },
  { iso: 'PT', name: 'Portugal', flag: '🇵🇹', dial: '+351' },
  { iso: 'US', name: 'Estados Unidos / Canadá', flag: '🇺🇸', dial: '+1' },
  { iso: 'ES', name: 'Espanha', flag: '🇪🇸', dial: '+34' },
  { iso: 'FR', name: 'França', flag: '🇫🇷', dial: '+33' },
  { iso: 'GB', name: 'Reino Unido', flag: '🇬🇧', dial: '+44' },
  { iso: 'IT', name: 'Itália', flag: '🇮🇹', dial: '+39' },
  { iso: 'DE', name: 'Alemanha', flag: '🇩🇪', dial: '+49' },
  { iso: 'IE', name: 'Irlanda', flag: '🇮🇪', dial: '+353' },
  { iso: 'CH', name: 'Suíça', flag: '🇨🇭', dial: '+41' },
  { iso: 'AO', name: 'Angola', flag: '🇦🇴', dial: '+244' },
  { iso: 'MZ', name: 'Moçambique', flag: '🇲🇿', dial: '+258' },
  { iso: 'AR', name: 'Argentina', flag: '🇦🇷', dial: '+54' },
  { iso: 'CL', name: 'Chile', flag: '🇨🇱', dial: '+56' },
  { iso: 'MX', name: 'México', flag: '🇲🇽', dial: '+52' },
  { iso: 'PY', name: 'Paraguai', flag: '🇵🇾', dial: '+595' },
  { iso: 'UY', name: 'Uruguai', flag: '🇺🇾', dial: '+598' },
]

export const DEFAULT_DIAL = '+55'

/**
 * Separa um número guardado em DDI + parte local, para preencher o PhoneInput.
 * Aceita E.164 ("+351912...") e números legados sem "+" (assume Brasil).
 */
export function splitE164(value?: string | null): { dial: string; local: string } {
  const v = (value ?? '').trim()
  if (!v) return { dial: DEFAULT_DIAL, local: '' }

  if (v.startsWith('+')) {
    const digits = v.slice(1).replace(/\D/g, '')
    // casa pelo prefixo de DDI mais longo
    const byLongest = [...COUNTRIES].sort(
      (a, b) => b.dial.length - a.dial.length
    )
    for (const c of byLongest) {
      const d = c.dial.replace('+', '')
      if (digits.startsWith(d)) {
        return { dial: c.dial, local: digits.slice(d.length) }
      }
    }
    return { dial: DEFAULT_DIAL, local: digits }
  }

  // Legado (sem "+"): assume Brasil.
  return { dial: DEFAULT_DIAL, local: v.replace(/\D/g, '') }
}

/** Compõe E.164 a partir do DDI e da parte local. Vazio se não houver número. */
export function toE164(dial: string, local: string): string {
  const d = local.replace(/\D/g, '')
  if (!d) return ''
  return `${dial}${d}`
}

/**
 * Dígitos para o link do WhatsApp (wa.me/<digits>), já com código do país.
 * - E.164 ("+...") → usa como está (corrige Portugal, EUA, etc.).
 * - Legado com "55" na frente e tamanho de internacional → usa como está.
 * - Legado "cru" (até 11 dígitos) → assume Brasil e prefixa 55.
 */
export function waDigits(raw?: string | null): string {
  if (!raw) return ''
  const trimmed = String(raw).trim()
  const digits = trimmed.replace(/\D/g, '')
  if (!digits) return ''
  if (trimmed.startsWith('+')) return digits
  if (digits.startsWith('55') && digits.length >= 12) return digits
  if (digits.length <= 11) return `55${digits}`
  return digits
}

/** Link completo do WhatsApp para um número guardado. */
export function waLink(raw?: string | null): string {
  return `https://wa.me/${waDigits(raw)}`
}
