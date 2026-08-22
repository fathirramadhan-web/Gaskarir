import ErrorPage from '../error-page'

export default function RequestTimeout() {
  return (
    <ErrorPage
      code="408"
      title="Server-nya nunggu sampai ngantuk"
      description="Request kamu lama banget sampe server keburu tidur. Refresh aja, siapa tahu kali ini lebih cepat."
      image="/408.png"
      imageAlt="Karakter GasKarir mengantuk menunggu request yang lama"
    />
  )
}
