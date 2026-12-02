import { redirect } from 'next/navigation'

/** The provinces' overview is the admin's home. */
export default function ProvincesIndex() {
  redirect('/admin')
}
