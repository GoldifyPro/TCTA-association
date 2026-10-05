import { ApiError } from '../api/client'
import type { NewsChanges, NewsPost } from '../api/types'
import { unsplash } from './images'

const article = (
  id: number,
  category: NewsPost['category'],
  publishedOn: string,
  title: string,
  summary: string,
  photo: string,
  status: NewsPost['status'] = 'PUBLISHED',
): NewsPost => ({
  id,
  title,
  category,
  summary,
  body: `${summary}\n\nThis is sample text for the demo. When TCTA publishes a post from the dashboard, its full article appears here.`,
  status,
  publishedOn,
  imageUrl: unsplash(photo),
  attachmentUrl: null,
  attachmentName: '',
})

// The approved design's articles, plus one draft that only admins see.
const posts: NewsPost[] = [
  article(1, 'TCTA_NEWS', '2026-09-15', 'TCTA One-Stop Centre Opens for the 2026 Cashew Season', 'The TCTA One-Stop Centre in Mtwara is now operational for the 2026 cashew buying season. Members can submit issues and claims through the member portal or by visiting the centre directly.', '1573555657105-47a0bb37c3ea'),
  article(2, 'TCTA_NEWS', '2026-09-10', 'Membership Registration Now Open for the 2026 Season', 'TCTA is now accepting membership applications for the 2026 cashew season. Cashew traders who wish to benefit from collective representation and support are encouraged to apply.', '1741635914985-256817ecba26'),
  article(3, 'REGULATORY', '2026-08-20', 'Cashewnut Board of Tanzania: Quality Standards Update for 2026', 'The Cashewnut Board of Tanzania (CBT) has issued updated quality standards and grading specifications for the 2026 buying season. Members are advised to familiarise themselves with these updates.', '1710141530542-f792450e736e'),
  article(4, 'MARKET_UPDATE', '2026-08-12', 'Cashew Market Overview: 2026 Season Outlook', 'A summary of current market conditions, indicative prices and factors expected to influence the 2026 cashew buying season in Tanzania.', '1778079247396-9c0e01c83c8b'),
  article(5, 'TCTA_NEWS', '2026-07-22', 'TCTA Leadership Council Meeting, July 2026', 'TCTA held its quarterly Leadership Council meeting in Mtwara. Key items discussed included preparation for the 2026 season, membership targets and operational planning.', '1744973055006-a1c7dd30da62'),
  article(6, 'CASHEW_INDUSTRY', '2026-06-18', "Tanzania Remains East Africa's Largest Cashew Producer", 'Tanzania continues to rank as the largest cashew producer in East Africa, with the southern regions of Mtwara and Lindi accounting for the majority of national production.', '1741635914985-256817ecba26'),
  article(7, 'MARKET_UPDATE', '2026-10-01', 'October price movements (draft)', 'A draft that is not on the website yet.', '1573555657105-47a0bb37c3ea', 'DRAFT'),
]

const newestFirst = (a: NewsPost, b: NewsPost) => b.publishedOn.localeCompare(a.publishedOn) || b.id - a.id

export const mockNews = () => posts.filter(p => p.status === 'PUBLISHED').sort(newestFirst)
export const mockAllNews = () => [...posts].sort(newestFirst)

export function mockNewsPost(id: number): NewsPost {
  const post = posts.find(p => p.id === id && p.status === 'PUBLISHED')
  if (!post) throw new ApiError('Not found.', 404)
  return post
}

export function mockSaveNews(id: number | null, changes: NewsChanges, files: { image?: File | null; attachment?: File | null; removeImage?: boolean; removeAttachment?: boolean }): NewsPost {
  if (!changes.title.trim()) throw new ApiError('Give the post a title.', 400)
  if (!changes.summary.trim()) throw new ApiError('Write a short summary for the news card.', 400)
  const current = posts.find(p => p.id === id)
  const saved: NewsPost = {
    ...(current ?? { id: Math.max(0, ...posts.map(p => p.id)) + 1, imageUrl: null, attachmentUrl: null, attachmentName: '' }),
    ...changes,
    title: changes.title.trim(),
    summary: changes.summary.trim(),
  }
  if (files.removeImage) saved.imageUrl = null
  if (files.image) saved.imageUrl = URL.createObjectURL(files.image)
  if (files.removeAttachment) Object.assign(saved, { attachmentUrl: null, attachmentName: '' })
  if (files.attachment) Object.assign(saved, { attachmentUrl: '#', attachmentName: files.attachment.name })
  if (current) posts[posts.indexOf(current)] = saved
  else posts.push(saved)
  return saved
}

export function mockDeleteNews(id: number): void {
  const index = posts.findIndex(p => p.id === id)
  if (index !== -1) posts.splice(index, 1)
}
