import ErrorPage from '../error-page'

export default function Conflict() {
  return (
    <ErrorPage
      code="409"
      title="Data-nya konflik, coba refresh"
      description="Ada dua perubahan nabrak di tempat yang sama kayak komen gak akur. Refresh dulu, terus ulangi langkahnya pelan-pelan."
      image="/409.png"
      imageAlt="Karakter GasKarir kebingungan melihat data yang berkonflik"
    />
  )
}
