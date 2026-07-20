import { act, render, waitFor } from '@testing-library/react'
import PrismMac from '@/components/PrismMac'

const mockLoadExternalResource = jest.fn()
const mockContentLoaded = jest.fn()
const mockMermaidInitialize = jest.fn()
const mockMermaidRun = jest.fn()

jest.mock('next/navigation', () => ({
  usePathname: () => '/technology/test-post'
}))

jest.mock('@/lib/global', () => ({
  useGlobal: () => ({ isDarkMode: false })
}))

jest.mock('@/lib/config', () => ({
  siteConfig: key =>
    ({
      CODE_MAC_BAR: false,
      PRISM_JS_AUTO_LOADER: '/prism-autoloader.js',
      PRISM_JS_PATH: '/prism-components/',
      PRISM_THEME_SWITCH: false,
      PRISM_THEME_DARK_PATH: '/prism-dark.css',
      PRISM_THEME_LIGHT_PATH: '/prism-light.css',
      PRISM_THEME_PREFIX_PATH: '/prism.css',
      MERMAID_CDN: '/mermaid.js',
      CODE_LINE_NUMBERS: false,
      CODE_COLLAPSE: false,
      CODE_COLLAPSE_EXPAND_DEFAULT: true
    })[key]
}))

jest.mock('@/lib/utils', () => ({
  loadExternalResource: (...args) => mockLoadExternalResource(...args)
}))

describe('PrismMac', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="article-wrapper">
        <div id="notion-article"></div>
      </div>
    `
    window.mermaid = undefined
    mockContentLoaded.mockReset()
    mockMermaidInitialize.mockReset()
    mockMermaidRun.mockReset().mockResolvedValue(undefined)
    mockLoadExternalResource.mockReset()
    mockLoadExternalResource.mockImplementation(url => {
      if (url === '/mermaid.js') {
        window.mermaid = {
          contentLoaded: mockContentLoaded,
          initialize: mockMermaidInitialize,
          run: mockMermaidRun
        }
      }
      return Promise.resolve(url)
    })
  })

  it('initializes Mermaid when Notion adds code blocks after mount', async () => {
    render(<PrismMac />)

    expect(mockLoadExternalResource).not.toHaveBeenCalled()

    act(() => {
      document.querySelector('#notion-article').innerHTML = `
        <pre class="notion-code language-mermaid">
          <code class="language-mermaid">flowchart TD\nA--&gt;B</code>
        </pre>
      `
    })

    await waitFor(() => expect(mockMermaidRun).toHaveBeenCalledTimes(1))
    const chart = document.querySelector('.mermaid')
    expect(chart).toHaveTextContent('flowchart TD A-->B')
    expect(mockMermaidInitialize).toHaveBeenCalledWith({ startOnLoad: false })
    expect(mockMermaidRun).toHaveBeenCalledWith({ nodes: [chart] })
    expect(mockContentLoaded).not.toHaveBeenCalled()
    expect(mockLoadExternalResource).toHaveBeenCalledWith('/mermaid.js', 'js')
  })
})
