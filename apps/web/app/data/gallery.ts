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
  // The first entry is the full-width banner: the reception with the gold logo wall.
  { src: '/images/clinic/lobby.webp', widths: [1280, 960, 640], width: 1280, height: 853, captionKey: 'img_lobby' },
  { src: '/images/clinic/exam-room.webp', widths: [1600, 960, 640], width: 1600, height: 1067, captionKey: 'img_exam' },
  { src: '/images/clinic/entrance.webp', widths: [480], width: 480, height: 320, captionKey: 'img_entrance' },
  { src: '/images/clinic/sterilization.webp', widths: [1066, 640], width: 1066, height: 711, captionKey: 'img_sterilization' },
  { src: '/images/clinic/waiting.webp', widths: [480], width: 480, height: 320, captionKey: 'img_waiting' },
]

export const CLINIC_VIDEOS: ClinicVideo[] = [
  {
    src: '/media/clinic/clinic-tour.mp4',
    poster: '/media/clinic/clinic-tour.webp',
    width: 1080,
    height: 566,
    captionAr: 'جولة داخل العيادة — ٣:٠٠',
    captionEn: 'A tour inside the clinic — 3:00',
  },
  {
    src: '/media/clinic/clinic-0.mp4',
    poster: '/media/clinic/clinic-0.webp',
    width: 1080,
    height: 608,
    captionAr: 'د. خالد طالب — ٢:٥٢',
    captionEn: 'Dr. Khaled Teleb — 2:52',
  },
  {
    src: '/media/clinic/clinic-1.mp4',
    poster: '/media/clinic/clinic-1.webp',
    width: 1080,
    height: 608,
    captionAr: 'د. خالد طالب — ٢:١١',
    captionEn: 'Dr. Khaled Teleb — 2:11',
  },
  {
    src: '/media/clinic/clinic-2.mp4',
    poster: '/media/clinic/clinic-2.webp',
    width: 1080,
    height: 608,
    captionAr: 'د. خالد طالب — ٢:٣٩',
    captionEn: 'Dr. Khaled Teleb — 2:39',
  },
  {
    src: '/media/clinic/clinic-3.mp4',
    poster: '/media/clinic/clinic-3.webp',
    width: 1080,
    height: 608,
    captionAr: 'د. خالد طالب — ٢:٥٣',
    captionEn: 'Dr. Khaled Teleb — 2:53',
  },
  {
    src: '/media/clinic/clinic-4.mp4',
    poster: '/media/clinic/clinic-4.webp',
    width: 1080,
    height: 608,
    captionAr: 'د. خالد طالب — ٣:٢٣',
    captionEn: 'Dr. Khaled Teleb — 3:23',
  },
  {
    src: '/media/clinic/clinic-5.mp4',
    poster: '/media/clinic/clinic-5.webp',
    width: 1080,
    height: 608,
    captionAr: 'جلسة علاج داخل العيادة — ١:٣١',
    captionEn: 'A treatment session inside the clinic — 1:31',
  },
]

/** Build a srcset from the widths that exist for a photo (base file + `-<w>` variants). */
export function photoSrcset(photo: ClinicPhoto): string | undefined {
  if (!photo.widths.length) return undefined
  return photo.widths
    .map((w) => (w === photo.widths[0] ? `${photo.src} ${w}w` : `${photo.src.replace(/\.webp$/, `-${w}.webp`)} ${w}w`))
    .join(', ')
}
