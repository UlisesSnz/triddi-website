import { canUseDOM } from './canUseDOM'

export const getServerSideURL = () => {
  let url = process.env.NEXT_PUBLIC_SERVER_URL

  if (!url && process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  }

  if (!url) {
    url = 'http://localhost:3000'
  }

  return url
}

export const getClientSideURL = () => {
  if (canUseDOM) {
    const protocol = window.location.protocol
    const domain = window.location.hostname
    const port = window.location.port

    return `${protocol}//${domain}${port ? `:${port}` : ''}`
  }

  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) {
    return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  }

  return process.env.NEXT_PUBLIC_SERVER_URL || ''
}

export const getMediaImageURL = (url: string) => {
  const serverURL = process.env.NEXT_PUBLIC_SERVER_URL

  // Amplify's image optimizer fetches dynamic media through its public HTTPS URL.
  if (
    process.env.NEXT_PUBLIC_PAYLOAD_MEDIA_ABSOLUTE_URLS === 'true' &&
    serverURL?.startsWith('https://') &&
    url.startsWith('/api/media/file/')
  ) {
    return new URL(url, serverURL).href
  }

  return url
}
