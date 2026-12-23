// GitHub Pages serves the contents of dist/ at the custom domain root.
export const siteURL = new URL('https://www.strongerministry.com/')
export const basePath = siteURL.pathname
export const absoluteURL = path => new URL(path, siteURL).href

export const aliases = {
  'coopers-story-1': '/good-news/',
  'donate-page': '/donate/',
  'contact': '/#email-cooper'
}
