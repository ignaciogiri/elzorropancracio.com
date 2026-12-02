import { ProvinceRoute, provinceMetadata, provinceParams } from '@/features/admin/components/province-route'

export const generateStaticParams = provinceParams

export function generateMetadata({ params }: PageProps<'/admin/provincias/[code]/musica'>) {
  return provinceMetadata(params, 'music')
}

/** A province's Música. */
export default function Page({ params }: PageProps<'/admin/provincias/[code]/musica'>) {
  return <ProvinceRoute params={params} section="music" />
}
