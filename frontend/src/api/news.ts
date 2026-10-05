import { API_BASE_URL, isLive } from '../config'
import { mockDeleteNews, mockNewsPost, mockSaveNews } from '../mocks/news'
import { apiRequest } from './client'
import type { NewsChanges, NewsPost } from './types'

// News & Updates. Reading follows `news` (public); writing follows `adminNews`.

/** A file link from the API (`/api/news/5/image/`) as a full URL; other URLs (sample data) unchanged. */
export function fileUrl(path: string): string {
  return path.startsWith('/') ? `${API_BASE_URL}${path}` : path
}

// Posts without their own image use one of the site's cashew photos.
const FALLBACK_IMAGES = ['/cahsnuts_image1.webp', '/cahsnuts_image3.jpg', '/cashenuts_image4.webp']

/** The picture for a post's card and article page. */
export function newsImage(post: NewsPost): string {
  return post.imageUrl ? fileUrl(post.imageUrl) : FALLBACK_IMAGES[post.id % FALLBACK_IMAGES.length]
}

export function getNewsPost(id: number, signal?: AbortSignal): Promise<NewsPost> {
  if (!isLive('news')) return Promise.resolve().then(() => mockNewsPost(id))
  return apiRequest<NewsPost>(`/news/${id}/`, { signal, auth: false })
}

export interface NewsFiles {
  image?: File | null
  attachment?: File | null
  removeImage?: boolean
  removeAttachment?: boolean
}

/** Adds (`id` null) or edits a post, with any new or removed image and attachment. */
export function saveNewsPost(id: number | null, changes: NewsChanges, files: NewsFiles = {}): Promise<NewsPost> {
  if (!isLive('adminNews')) return Promise.resolve().then(() => mockSaveNews(id, changes, files))
  const form = new FormData()
  form.append('title', changes.title)
  form.append('category', changes.category)
  form.append('summary', changes.summary)
  form.append('body', changes.body)
  form.append('status', changes.status)
  form.append('published_on', changes.publishedOn)
  if (files.image) form.append('image', files.image)
  if (files.attachment) form.append('attachment', files.attachment)
  if (files.removeImage) form.append('remove_image', 'true')
  if (files.removeAttachment) form.append('remove_attachment', 'true')
  return apiRequest<NewsPost>(id === null ? '/news/manage/' : `/news/manage/${id}/`, {
    method: id === null ? 'POST' : 'PATCH',
    body: form,
  })
}

export async function deleteNewsPost(id: number): Promise<void> {
  if (!isLive('adminNews')) return mockDeleteNews(id)
  await apiRequest(`/news/manage/${id}/`, { method: 'DELETE' })
}
