/**
 * The clinic album. Photos live in /public/images/clinic; each entry carries the
 * widths that exist on disk so the grid can serve a small file on phones.
 *
 * Videos are added here as they arrive from the clinic: drop the compressed
 * files in /public/media/clinic, add an entry, and the videos block on
 * /gallery switches on by itself (it stays hidden while this list is empty).
 */
export type ClinicPhoto = {
  src: string
  widths: number[]
  width: number
  height: number
  /** Key under `s2.` used as the caption and as the alt text. */
  captionKey: string
}

export type ClinicVideo = {
  src: string
  poster: string
  width: number
  height: number
  captionAr: string
  captionEn: string
  mime?: string
}

export const CLINIC_PHOTOS: ClinicPhoto[] = [
  { src: '/images/clinic/lobby.webp', widths: [600], width: 600, height: 400, captionKey: 'img_lobby' },
  { src: '/images/clinic/exam-room.webp', widths: [1600, 960, 640], width: 1600, height: 686, captionKey: 'img_exam' },
  { src: '/images/clinic/entrance.webp', widths: [480], width: 480, height: 320, captionKey: 'img_entrance' },
  { src: '/images/clinic/sterilization.webp', widths: [875, 640], width: 875, height: 1313, captionKey: 'img_sterilization' },
  { src: '/images/clinic/waiting.webp', widths: [480], width: 480, height: 360, captionKey: 'img_waiting' },
]

export const CLINIC_VIDEOS: ClinicVideo[] = []

/** Build a srcset from the widths that exist for a photo (base file + `-<w>` variants). */
export function photoSrcset(photo: ClinicPhoto): string | undefined {
  if (!photo.widths.length) return undefined
  return photo.widths
    .map((w) => (w === photo.widths[0] ? `${photo.src} ${w}w` : `${photo.src.replace(/\.webp$/, `-${w}.webp`)} ${w}w`))
    .join(', ')
}
