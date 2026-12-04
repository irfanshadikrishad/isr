import { useCallback, useEffect, useRef, useState } from 'react'

const RESET_DELAY_MS = 2000

async function write_to_clipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch {
    // Permission denied or insecure context: fall through to legacy path
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = text
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const ok = document.execCommand('copy')
    document.body.removeChild(textarea)
    return ok
  } catch {
    return false
  }
}

export function useCopyToClipboard(resetDelay: number = RESET_DELAY_MS) {
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // Clear any pending reset when the component unmounts
  useEffect(() => {
    return () => {
      if (timer.current) clearTimeout(timer.current)
    }
  }, [])

  const copy = useCallback(
    async (text: string): Promise<boolean> => {
      const ok = await write_to_clipboard(text)

      // Restart the timer on rapid repeat clicks
      if (timer.current) clearTimeout(timer.current)

      if (!ok) {
        setCopied(false)
        return false
      }

      setCopied(true)
      timer.current = setTimeout(() => setCopied(false), resetDelay)
      return true
    },
    [resetDelay]
  )

  return { copied, copy }
}
