import { ProvinceRoute, provinceMetadata, provinceParams } from '@/features/admin/components/province-route'

export const generateStaticParams = provinceParams

export function generateMetadata({ params }: PageProps<'/admin/provincias/[code]/pistas'>) {
  return provinceMetadata(params, 'clues')
}

/** A province's Pistas. */
export default function Page({ params }: PageProps<'/admin/provincias/[code]/pistas'>) {
  return <ProvinceRoute params={params} section="clues" />
}
