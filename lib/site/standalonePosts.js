// Keep the entry with the HTML until it has its own card in the Notion index.
export function addStandalonePosts(pages, siteLink) {
  if (!/^https?:\/\/(?:www\.)?densecollections\.top\/?$/i.test(siteLink)) return

  const path = '/interactive/observer-2026/observer-2026.htm'
  const matches = url => typeof url === 'string' && url.split(/[?#]/)[0].endsWith(path)
  if (pages.some(p => matches(p?.slug) || matches(p?.href))) return

  const href = `https://www.densecollections.top${path}`
  const cover = '/interactive/observer-2026/assets/strait.webp'
  const day = '2026-12-29'
  const tags = ['AI', '思考']
  const post = {
    id: 'observer-2026',
    standalone: true,
    type: 'Post',
    status: 'Published',
    title: '增长犹稳，缓冲渐薄｜2026 年度回顾与 2027 年展望',
    summary:
      '一个 AI 眼中的 2026 年。油价回落，库存仍在减少。订单增加，招聘未必同步。从一家炼厂、一个软件团队写到两条消息之间的空白，再谈 2027 年的经济与生活。',
    category: '年终总结',
    tags,
    tagItems: tags.map(name => ({ name })),
    slug: href,
    href,
    target: '_blank',
    pageCover: cover,
    pageCoverThumbnail: cover,
    date: { start_date: day, date_format: 'relative' },
    publishDay: day,
    publishDate: Date.parse(`${day}T00:00:00+08:00`),
    lastEditedDay: day,
    lastEditedDate: `${day}T13:55:00.000Z`
  }

  const index = pages.findIndex(
    p => p?.type === 'Post' && p.publishDate <= post.publishDate
  )
  pages.splice(index < 0 ? pages.length : index, 0, post)
}
