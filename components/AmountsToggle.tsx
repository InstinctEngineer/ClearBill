'use client'

import { Eye, EyeOff } from 'lucide-react'

/** The eye button that shows or hides dollar amounts (see useShowAmounts). */
export default function AmountsToggle({ shown, onToggle }: { shown: boolean; onToggle: () => void }) {
  const Icon = shown ? EyeOff : Eye
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={shown}
      title={shown ? 'Hide amounts' : 'Show amounts'}
      className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
    >
      <Icon className="h-4 w-4" />
      {shown ? 'Hide amounts' : 'Show amounts'}
    </button>
  )
}
