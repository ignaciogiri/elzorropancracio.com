'use server'

import { redirect } from 'next/navigation'

import { copy } from '@/lib/copy/es-ar'

import { checkPassword, endSession, startSession } from './admin-session'

export type LoginState = { error: string | null }

export async function login(
  _prev: LoginState,
  formData: FormData
): Promise<LoginState> {
  const password = formData.get('password')
  if (typeof password !== 'string' || !checkPassword(password)) {
    return { error: copy.admin.wrongPassword }
  }
  await startSession()
  redirect('/admin')
}

export async function logout(): Promise<void> {
  await endSession()
  redirect('/admin/login')
}
