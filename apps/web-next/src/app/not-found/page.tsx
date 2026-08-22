import ErrorPage from '../error-page'

export default function NotFound() {
  return (
    <ErrorPage
      code="404"
      title="Halaman gak ketemu"
      description="Waduh, yang kamu cari kayaknya udah pindah atau emang gak pernah ada. Gpp, everyone starts somewhere. Balik aja gas."
      image="/404.png"
      imageAlt="Karakter GasKarir bingung mencari halaman yang tidak ditemukan"
    />
  )
}
