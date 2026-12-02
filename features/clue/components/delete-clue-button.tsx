'use client'

import { Trash2Icon } from 'lucide-react'
import { useState, useTransition } from 'react'

import { Button } from '@/components/ui/button'
import { copy } from '@/lib/copy/es-ar'

import { deleteClue } from '../clue-actions'

export function DeleteClueButton({
  id,
  disabled,
}: {
  id: string
  disabled: boolean
}) {
  const [pending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  return (
    <div className="flex shrink-0 items-center gap-2">
      {error && <span className="text-xs text-destructive">{error}</span>}
      <Button
        variant="ghost"
        size="icon-sm"
        disabled={disabled || pending}
        aria-label={copy.admin.deleteClue}
        title={disabled ? copy.admin.lastClue : copy.admin.deleteClue}
        onClick={() =>
          startTransition(async () => {
            const result = await deleteClue(id)
            setError(result.error)
          })
        }
      >
        <Trash2Icon />
      </Button>
    </div>
  )
}
