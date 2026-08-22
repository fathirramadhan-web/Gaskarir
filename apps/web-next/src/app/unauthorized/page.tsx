import ErrorPage from '../error-page'

export default function Unauthorized() {
  return (
    <ErrorPage
      code="401"
      title="Eitss, login dulu"
      description="Kamu belum login, jadi gak bisa masuk sini. Login dulu biar gak jadi tamu misterius."
      image="/401.png"
      imageAlt="Karakter GasKarir menolak akses tanpa login"
    />
  )
}
