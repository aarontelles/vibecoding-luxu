'use server'

import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { Locale } from '@/lib/i18n'
import { updateUserRole as dbUpdateUserRole } from '@/lib/admin'

export async function setLocale(locale: Locale) {
  const cookieStore = await cookies()
  cookieStore.set('luxe_locale', locale, {
    maxAge: 31536000, // 1 year
    path: '/',
  })
  revalidatePath('/')
}

export async function updateUserRole(
  userId: string,
  role: 'user' | 'admin'
): Promise<{ error: string | null }> {
  const result = await dbUpdateUserRole(userId, role)
  if (!result.error) {
    revalidatePath('/admin')
  }
  return result
}
