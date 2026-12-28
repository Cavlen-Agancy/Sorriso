/**
 * Clinic articles.
 *
 * Every article starts as `draft`: it renders only with ?preview=1, is never
 * indexed, and never enters the sitemap. The clinic's dentist reviews the text
 * and flips it to `published`, and only then does it show up on the listing
 * page, in the navigation and in the sitemap.
 *
 * Nothing here is a diagnosis or a treatment promise: general dental education
 * only, with a clear line that it does not replace a visit.
 */
export type ArticleStatus = 'draft' | 'published'

export interface Article {
  slug: string
  status: ArticleStatus
  /** ISO date the clinic approved the text, shown as the publish date. */
  publishedAt: string
  readingMinutes: number
  categoryAr: string
  categoryEn: string
  titleAr: string
  titleEn: string
  excerptAr: string
  excerptEn: string
  bodyAr: string[]
  bodyEn: string[]
}

export const ARTICLES: Article[] = [
  {
    slug: 'gum-health',
    status: 'draft',
    publishedAt: '2026-12-28',
    readingMinutes: 4,
    categoryAr: 'صحة الفم',
    categoryEn: 'Oral health',
    titleAr: 'صحة اللثة: علامات تستاهل زيارة طبيب الأسنان',
    titleEn: 'Gum health: signs that are worth a dental visit',
    excerptAr: 'اللثة السليمة مش بس بتظهر بلون وردي، لكنها كمان مش بتدمي عند التنظيف. دي أهم العلامات اللي تستاهل متتجاهلهاش.',
    excerptEn: 'Healthy gums are not only about colour: they should not bleed when you clean your teeth. These are the signs worth acting on.',
    bodyAr: [
      'اللثة جزء من صحة الفم مش حاجة منفصلة عن الأسنان. لما البلاك يفضل على حدود اللثة فترة، اللثة بتهيج وبتورم، وده اللي بيخلي التنظيف اليومي يبقى مؤلم أو يدمي.',
      'من العلامات اللي تستاهل زيارة: دم عند تفريش الأسنان أو استخدام الخيط بشكل متكرر، احمرار أو تورم مستمر، رائحة نفس مش بتتحسن مع التنظيف، انحسار اللثة وتراجعها عن حدود السن، أو ألم عند المضغ.',
      'التنظيف المنزلي المنتظم بفرشاة ناعمة ومعجون بالفلورايد، مع استخدام الخيط أو فرشاة ما بين الأسنان مرة يوميًا، هو الأساس. التنظيف عند الطبيب بيشيل الجير اللي الفرشاة مش بتوصله.',
      'لو العلامات دي مستمرة أكتر من أسبوعين، أو لو فيه نزيف متكرر أو ألم، الأفضل تحجز فحص. التشخيص المبكر بيخلي العلاج أبسط وأسرع.',
    ],
    bodyEn: [
      'Gums are part of oral health, not a separate topic from teeth. When plaque stays along the gum line, the gums become irritated and swollen, and daily cleaning turns painful or causes bleeding.',
      'Signs worth a visit: repeated bleeding while brushing or flossing, redness or swelling that does not settle, bad breath that does not improve with cleaning, gums pulling away from the tooth, or pain when chewing.',
      'The base is regular home care with a soft brush and fluoride toothpaste, plus floss or interdental brushes once a day. A professional cleaning removes the tartar that a brush cannot reach.',
      'If those signs last more than two weeks, or if bleeding or pain keeps coming back, book an examination. Early diagnosis keeps treatment simpler and shorter.',
    ],
  },
  {
    slug: 'first-visit',
    status: 'draft',
    publishedAt: '2026-12-28',
    readingMinutes: 3,
    categoryAr: 'زيارة العيادة',
    categoryEn: 'Visiting the clinic',
    titleAr: 'أول زيارة لطبيب الأسنان: إيه اللي بيحصل بالظبط',
    titleEn: 'A first dental visit: what actually happens',
    excerptAr: 'لو أول مرة تزور طبيب أسنان أو راجع بعد فترة طويلة، دي الخطوات المتوقعة في الزيارة الأولى.',
    excerptEn: 'If it is your first dental visit, or your first in a long time, these are the steps you can expect.',
    bodyAr: [
      'الزيارة الأولى غالبًا بتبدأ بأسئلة قصيرة: تاريخك الصحي، أدوية بتاخدها، وأي شكوى عندك دلوقتي. الإجابة الصريحة بتخلي الخطة أدق.',
      'بعدها فحص للفم والأسنان واللثة، وغالبًا أشعة بسيطة لو الطبيب شاف إنها محتاجة، عشان يشوف اللي مش ظاهر بالعين.',
      'الطبيب بعد كده بيشرح اللي لقاه والخيارات المتاحة، وبتتفقوا على الأولويات: إيه اللي محتاج علاج دلوقتي وإيه اللي ينفع يتأجل.',
      'الفحص الدوري كل ٦ شهور تقريبًا هو المتعارف عليه، لكن الطبيب ممكن يطلب ميعاد أقرب حسب حالة اللثة أو الأسنان أو عوامل زي التدخين والسكري.',
    ],
    bodyEn: [
      'A first visit usually starts with a short conversation: your health history, any medication you take, and what is bothering you today. Straight answers make the plan more accurate.',
      'Then comes an examination of the mouth, teeth and gums, and often a simple X-ray if the dentist thinks it is needed, to see what is not visible to the eye.',
      'The dentist explains what was found and the available options, and you agree on priorities: what needs treatment now and what can wait.',
      'A check-up every six months or so is the usual rhythm, but the dentist may ask to see you sooner depending on your gums, your teeth, or factors such as smoking and diabetes.',
    ],
  },
  {
    slug: 'kids-first-visit',
    status: 'draft',
    publishedAt: '2026-12-28',
    readingMinutes: 3,
    categoryAr: 'أسنان الأطفال',
    categoryEn: "Children's teeth",
    titleAr: 'أسنان الأطفال: امتى تبدأ الزيارات وليه',
    titleEn: "Children's teeth: when to start dental visits, and why",
    excerptAr: 'زيارة الطفل للعيادة بدري مش عناء زيادة، لكنها بتقلل احتمال العلاج الكبير بعدين.',
    excerptEn: 'Bringing a child early is not extra trouble: it lowers the chance of bigger treatment later.',
    bodyAr: [
      'المتعارف عليه إن أول زيارة تبقى مع ظهور أول سن أو في حدود أول سنة، وأشهر من كده كمان بيبقى مفيد عشان الطفل يتعوّد على المكان.',
      'الزيارة الأولى للطفل غالبًا قصيرة وودّية: تعرّف على الطبيب، فحص بسيط، ونصايح لتنظيف الأسنان والرضاعة والتغذية.',
      'تنظيف أسنان الطفل بيبدأ من أول سن: فرشاة صغيرة ناعمة ومعجون بالفلورايد بكمية مناسبة لعمره، وبمساعدة الأب أو الأم لحد ما الطفل يقدر ينظف بنفسه.',
      'الفلورايد والتنظيف المنتظم بيقللوا التسوس، لكن لو ظهرت بقع بيضاء أو بنية أو شكوى من ألم، الأفضل زيارة أقرب.',
    ],
    bodyEn: [
      'The usual guidance is a first visit when the first tooth appears or around the first birthday; starting early also helps a child get used to the place.',
      "A child's first visit is usually short and friendly: meeting the dentist, a simple examination, and advice on cleaning, feeding and diet.",
      "Cleaning a child's teeth starts with the first tooth: a small soft brush and fluoride toothpaste in an amount suited to the child's age, with a parent helping until the child can do it alone.",
      'Fluoride and regular cleaning reduce decay, but if white or brown spots appear, or the child complains of pain, it is worth coming sooner.',
    ],
  },
  {
    slug: 'whitening-basics',
    status: 'draft',
    publishedAt: '2026-12-28',
    readingMinutes: 4,
    categoryAr: 'تجميل الأسنان',
    categoryEn: 'Cosmetic dentistry',
    titleAr: 'تبييض الأسنان: إيه اللي تتوقعه فعلًا',
    titleEn: 'Teeth whitening: what to realistically expect',
    excerptAr: 'التبييض بيحسّن لون الأسنان الطبيعية، لكنه مش بيغيّر لون الحشوات والتيجان، ومش مناسب لكل حالة.',
    excerptEn: 'Whitening improves the colour of natural teeth, but it does not change fillings or crowns, and it is not right for every case.',
    bodyAr: [
      'التبييض بيشتغل على الأسنان الطبيعية، ونتيجته بتختلف من شخص للتاني حسب لون السن الأصلي وسبب التصبغ. مفيش درجة واحدة مضمونة لكل الناس.',
      'قبل التبييض لازم فحص: التسوس ومشاكل اللثة لازم تتعالج الأول، والحشوات والتيجان مش بتتغير درجتها مع التبييض.',
      'الحساسية المؤقتة من أشهر الأعراض بعد الجلسات، وغالبًا بتخف بعد فترة قصيرة. الطبيب بيظبط التركيز والمدة على حسب حالتك.',
      'بعد التبييض، تقليل القهوة والشاي والتدخين بيساعد النتيجة تفضل مدة أطول، والتنظيف المنتظم بيمنع تراكم التصبغات من جديد.',
    ],
    bodyEn: [
      'Whitening works on natural teeth, and the result differs from one person to another depending on the natural shade and the cause of the staining. There is no single guaranteed shade for everyone.',
      'An examination comes first: decay and gum problems are treated before whitening, and fillings and crowns do not change shade with it.',
      'Temporary sensitivity is one of the most common effects after sessions, and it usually settles quickly. The dentist adjusts strength and duration to your case.',
      'After whitening, cutting down coffee, tea and smoking helps the result last longer, and regular cleaning prevents new stains from building up.',
    ],
  },
]

export const PUBLISHED_ARTICLES = ARTICLES.filter((a) => a.status === 'published')

export function findArticle(slug: string): Article | undefined {
  return ARTICLES.find((a) => a.slug === slug)
}
