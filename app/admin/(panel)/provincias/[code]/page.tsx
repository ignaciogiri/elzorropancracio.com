import { ProvinceRoute, provinceMetadata, provinceParams } from '@/features/admin/components/province-route'

export const generateStaticParams = provinceParams

export function generateMetadata({ params }: PageProps<'/admin/provincias/[code]'>) {
  return provinceMetadata(params, 'talk')
}

/** A province's Diálogos (con sus voces). */
export default function Page({ params }: PageProps<'/admin/provincias/[code]'>) {
  return <ProvinceRoute params={params} section="talk" />
}
