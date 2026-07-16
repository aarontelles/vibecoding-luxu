'use server'
 
import { cookies } from 'next/headers'
import { revalidatePath } from 'next/cache'
import { Locale } from '@/lib/i18n'
 
export async function setLocale(locale: Locale) {
  const cookieStore = await cookies()
  cookieStore.set('luxe_locale', locale, {
    maxAge: 31536000, // 1 year
    path: '/',
  })
  revalidatePath('/')
}
