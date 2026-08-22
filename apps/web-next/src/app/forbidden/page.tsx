import ErrorPage from '../error-page'

export default function Forbidden() {
  return (
    <ErrorPage
      code="403"
      title="Zona terlarang bestie"
      description="Kamu udah login, tapi area ini bukan buat kamu. Ibaratnya VIP section, kamu belum punya wristband-nya."
      image="/403.png"
      imageAlt="Karakter GasKarir menghalangi akses ke area terlarang"
    />
  )
}
