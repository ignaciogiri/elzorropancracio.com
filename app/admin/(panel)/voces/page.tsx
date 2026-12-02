import { redirect } from 'next/navigation'

/** Those lines now live in each province's Diálogos (and the finale on the home page). */
export default function OldVoicesPage() {
  redirect('/admin')
}
