import ErrorPage from '../error-page'

export default function BadRequest() {
  return (
    <ErrorPage
      code="400"
      title="Request-nya aneh banget"
      description="Server bingung mau jawab apa. Kayak kamu chat 'p' doang terus nunggu balesan. Coba ulangi atau balik dulu gas."
      image="/400.png"
      imageAlt="Karakter GasKarir bingung lihat request yang tidak jelas"
    />
  )
}
