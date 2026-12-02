import { AdminSpinner } from '@/features/admin/components/admin-spinner'

/** Every admin page while it loads: the sidebar stays, a spinner in the middle. */
export default function AdminLoading() {
  return <AdminSpinner />
}
