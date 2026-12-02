'use client'

import { useActionState, useRef } from 'react'

import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { PROVINCES } from '@/features/province/province-data'
import { copy } from '@/lib/copy/es-ar'

import { createClue } from '../clue-actions'
import type { ClueFormState } from '../clue-schema'

const initial: ClueFormState = { status: 'idle' }

const items = PROVINCES.map((p) => ({ value: String(p.code), label: p.name }))

export function ClueForm() {
  const formRef = useRef<HTMLFormElement>(null)
  const [state, action, pending] = useActionState(
    async (prev: ClueFormState, formData: FormData) => {
      const next = await createClue(prev, formData)
      if (next.status === 'success') {
        const text = formRef.current?.elements.namedItem('text')
        if (text instanceof HTMLTextAreaElement) text.value = ''
      }
      return next
    },
    initial
  )

  return (
    <form ref={formRef} action={action} className="grid gap-4">
      <div className="grid gap-2">
        <Label htmlFor="provinceCode">{copy.clueForm.province}</Label>
        <Select name="provinceCode" items={items} defaultValue="1" required>
          <SelectTrigger id="provinceCode" className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {items.map((item) => (
              <SelectItem key={item.value} value={item.value}>
                {item.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="text">{copy.clueForm.clue}</Label>
        <Textarea
          id="text"
          name="text"
          required
          minLength={8}
          maxLength={200}
          placeholder={copy.clueForm.placeholder}
        />
        <p className="text-xs text-pretty text-muted-foreground">
          {copy.clueForm.help}
        </p>
      </div>
      {state.status !== 'idle' && (
        <Alert variant={state.status === 'error' ? 'destructive' : 'default'}>
          <AlertDescription>{state.message}</AlertDescription>
        </Alert>
      )}
      <Button type="submit" size="lg" disabled={pending}>
        {pending ? copy.clueForm.saving : copy.clueForm.submit}
      </Button>
    </form>
  )
}
