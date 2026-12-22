import { getCollection, type CollectionEntry } from 'astro:content'

type Metadata = CollectionEntry<'writeups'>['data']

export async function getLibrary() {
  const posts = await getCollection('writeups')
  return posts.sort((a,b) => b.data.date.valueOf()-a.data.date.valueOf() || a.slug.localeCompare(b.slug))
}

export function systemLabel(data: Metadata) {
  return data.tags.includes('windows') ? 'Windows' : data.tags.includes('linux') ? 'Linux' : data.platform
}

export function searchText(data: Metadata) {
  return [data.title, data.platform, data.difficulty, systemLabel(data), ...data.tags, data.description].join(' ').toLowerCase()
}
