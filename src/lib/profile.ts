// 個人資料（src/data/profile.yaml）。階段 0 凍結。
import { getEntry, type CollectionEntry } from 'astro:content';
import { existingAsset } from './assets';

export type ProfileData = CollectionEntry<'profile'>['data'];
/** resume 在 public/ 找不到檔案時是 undefined：履歷按鈕與連結一律隱藏。 */
export type Profile = Omit<ProfileData, 'resume'> & { resume: string | undefined };
export type Stat = ProfileData['heroStats'][number];
export type SkillGroup = ProfileData['skills'][number];

export async function getProfile(): Promise<Profile> {
  const entry = await getEntry('profile', 'site');
  if (!entry) throw new Error('src/data/profile.yaml 少了 id: site 這一筆');
  return { ...entry.data, resume: existingAsset(entry.data.resume) };
}
