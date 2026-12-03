/*
 * Velofun demo data — everything here is sample data.
 * Places are around Babol (Mazandaran). Coordinates are approximate and the
 * cafés, restaurants and shops are invented names, shown with a "sample" label.
 */

export const BABOL = { lng: 52.6789, lat: 36.5513 };

export const UNIVERSITIES = [
  { id: 'nit', name: 'دانشگاه صنعتی نوشیروانی', city: 'بابل', lng: 52.6826, lat: 36.5612 },
  { id: 'mubabol', name: 'دانشگاه علوم پزشکی بابل', city: 'بابل', lng: 52.6866, lat: 36.5452 },
  { id: 'iau', name: 'دانشگاه آزاد اسلامی بابل', city: 'بابل', lng: 52.6655, lat: 36.5365 },
  { id: 'umz', name: 'دانشگاه مازندران', city: 'بابلسر', lng: 52.6522, lat: 36.7065 },
];

export const CATS = [
  { id: 'cafe', label: 'کافه' },
  { id: 'food', label: 'رستوران' },
  { id: 'park', label: 'پارک و طبیعت' },
  { id: 'sight', label: 'جاذبه‌ها' },
  { id: 'cinema', label: 'سینما' },
  { id: 'fun', label: 'سرگرمی' },
  { id: 'sport', label: 'ورزشی' },
  { id: 'culture', label: 'فرهنگی' },
];

export const CAT_LABEL = Object.fromEntries(CATS.map((c) => [c.id, c.label]));

/** Colour pair per category: [soft, deep] — used for model and tiles. */
export const CAT_COLORS = {
  cafe: ['#F3C9A6', '#C9814F'],
  food: ['#F4B8A3', '#D0654B'],
  park: ['#BFDDB0', '#4F8D5E'],
  sight: ['#B9E0D9', '#2F8C82'],
  cinema: ['#D6CCEE', '#7A64B8'],
  fun: ['#BFDCF2', '#3F7FB8'],
  sport: ['#B7E0DA', '#2F8C80'],
  culture: ['#F0D9A8', '#A97B26'],
  campus: ['#C7D8F0', '#3F6FB0'],
};

const P = (id, name, cat, dLat, dLng, o) => ({
  id,
  name,
  cat,
  lat: +(BABOL.lat + dLat).toFixed(5),
  lng: +(BABOL.lng + dLng).toFixed(5),
  price: 1,
  rating: 4.3,
  reviews: 20,
  busy: 40,
  isNew: false,
  status: 'unclaimed',
  hours: '۹ تا ۲۳',
  tags: [],
  mins: 60,
  ...o,
});

/* tags: quiet, food, group, solo, outdoor, fun, active, study, date, night */
export const PLACES = [
  P('baloot', 'کافه بلوط', 'cafe', 0.0071, 0.0049, { price: 1, rating: 4.6, reviews: 38, busy: 72, status: 'verified', hours: '۸ تا ۲۳', tags: ['quiet', 'food', 'group', 'solo', 'study'], mins: 45, desc: 'یه کافهٔ دنج روبه‌روی دانشگاه؛ میزهای بزرگ، پریز کنار هر صندلی و قهوهٔ دمی خوب.', amen: ['وای‌فای', 'پریز برق', 'مناسب مطالعه'] }),
  P('narenj', 'کافه نارنج', 'cafe', 0.0021, -0.0042, { price: 2, rating: 4.4, reviews: 61, busy: 85, status: 'partner', hours: '۱۰ تا ۲۴', tags: ['group', 'date', 'night'], mins: 60, desc: 'حیاط پر از درخت نارنج و نور گرم شب؛ برای دورهمی بعد از کلاس.', amen: ['فضای باز', 'موسیقی زنده پنجشنبه‌ها'] }),
  P('daftar', 'کافه کتاب دفتر', 'cafe', -0.0034, 0.0021, { price: 1, rating: 4.7, reviews: 44, busy: 30, isNew: true, status: 'verified', hours: '۹ تا ۲۲', tags: ['quiet', 'solo', 'study'], mins: 90, desc: 'قفسه‌های کتاب، صدای آروم و چای خوب؛ جای درس خوندن بی‌دغدغه.', amen: ['کتابخانه', 'سکوت', 'وای‌فای'] }),
  P('mehtab', 'کافه مهتاب', 'cafe', 0.0102, -0.0061, { price: 3, rating: 4.2, reviews: 27, busy: 55, hours: '۱۲ تا ۱', tags: ['date', 'night', 'group'], mins: 75, desc: 'کافهٔ پشت‌بامی با منظرهٔ شهر؛ گرون‌تر، ولی غروبش می‌ارزه.', amen: ['پشت‌بام', 'دسر خونگی'] }),
  P('tanoor', 'کافه تنور', 'cafe', -0.0089, -0.0018, { price: 1, rating: 4.1, reviews: 15, busy: 20, isNew: true, hours: '۷ تا ۲۰', tags: ['food', 'solo', 'quiet'], mins: 30, desc: 'نون تازه و قهوهٔ ارزون برای صبحونهٔ قبل از کلاس هشت.', amen: ['صبحانه', 'بیرون‌بر'] }),
  P('sarv', 'رستوران سرو', 'food', 0.0046, 0.0093, { price: 2, rating: 4.5, reviews: 88, busy: 90, status: 'partner', hours: '۱۲ تا ۲۳', tags: ['food', 'group'], mins: 60, desc: 'غذای خونگی مازندرانی و میزهای بزرگ؛ ظهرها شلوغه، زود برو.', amen: ['غذای محلی', 'میز ۱۰ نفره'] }),
  P('kababi', 'کبابی حاج‌رضا', 'food', -0.0052, 0.0072, { price: 2, rating: 4.6, reviews: 120, busy: 78, hours: '۱۱ تا ۲۳', tags: ['food', 'group'], mins: 45, desc: 'کباب ذغالی و دوغ محلی؛ پاتوق ثابت بچه‌های خوابگاه.', amen: ['ذغالی', 'سالن خانوادگی'] }),
  P('pizza', 'پیتزا برش', 'food', 0.0013, 0.0035, { price: 1, rating: 4.0, reviews: 52, busy: 66, hours: '۱۲ تا ۲۴', tags: ['food', 'solo', 'group', 'night'], mins: 30, desc: 'پیتزای برشی و ارزون؛ برای وقتی بین دو کلاس فقط بیست دقیقه وقت داری.', amen: ['برشی', 'بیرون‌بر'] }),
  P('mirzaghasemi', 'خانهٔ میرزاقاسمی', 'food', -0.0118, -0.0067, { price: 1, rating: 4.4, reviews: 33, busy: 35, isNew: true, hours: '۱۲ تا ۲۲', tags: ['food', 'quiet', 'group'], mins: 60, desc: 'منوی کوتاه شمالی با قیمت دانشجویی؛ کته‌کباب‌ش معروفه.', amen: ['غذای محلی'] }),
  P('steak', 'استیک‌هاوس شمال', 'food', 0.0127, 0.0108, { price: 3, rating: 4.3, reviews: 41, busy: 48, hours: '۱۸ تا ۲۴', tags: ['food', 'date', 'night'], mins: 90, desc: 'برای جشن تموم‌شدن امتحان‌ها؛ گرونه ولی رزرو کن.', amen: ['رزرو', 'پارکینگ'] }),
  P('shahr', 'پارک شهر', 'park', -0.0023, -0.0083, { price: 0, rating: 4.5, reviews: 210, busy: 50, status: 'municipal', hours: 'همیشه باز', tags: ['outdoor', 'quiet', 'group', 'solo', 'active'], mins: 45, desc: 'چمن، نیمکت و سایهٔ درخت؛ نزدیک‌ترین فرار از کلاس.', amen: ['نیمکت', 'زمین بازی', 'رایگان'] }),
  P('babolrud', 'ساحل بابلرود', 'park', 0.0149, 0.0021, { price: 0, rating: 4.6, reviews: 96, busy: 38, status: 'nature', hours: 'همیشه باز', tags: ['outdoor', 'quiet', 'solo', 'date', 'active'], mins: 60, desc: 'پیاده‌روی کنار رودخونه؛ عصرها نسیم خنکی داره.', amen: ['مسیر پیاده‌روی', 'رایگان'] }),
  P('jangal', 'جنگل‌پارک بابل', 'park', -0.0181, 0.0158, { price: 0, rating: 4.4, reviews: 74, busy: 25, status: 'nature', hours: '۶ تا ۲۲', tags: ['outdoor', 'quiet', 'group', 'active'], mins: 120, desc: 'درخت‌های بلند و مسیر دوچرخه؛ برای یه نیمه‌روز کامل.', amen: ['دوچرخه', 'آلاچیق'] }),
  P('pol', 'پل محمدحسن‌خان', 'sight', 0.0168, 0.0118, { price: 0, rating: 4.7, reviews: 180, busy: 45, status: 'municipal', hours: 'همیشه باز', tags: ['outdoor', 'date', 'solo', 'group'], mins: 45, desc: 'پل آجری تاریخی روی بابلرود؛ غروب‌ها نورپردازیش دیدنیه.', amen: ['تاریخی', 'عکاسی', 'رایگان'] }),
  P('masjed', 'مسجد جامع بابل', 'sight', 0.0035, -0.0108, { price: 0, rating: 4.6, reviews: 64, busy: 30, status: 'municipal', hours: '۶ تا ۲۱', tags: ['quiet', 'solo'], mins: 30, desc: 'بنای قدیمی با حیاط آروم وسط بازار.', amen: ['تاریخی', 'رایگان'] }),
  P('bazar', 'بازار قدیم', 'sight', 0.0058, -0.0129, { price: 1, rating: 4.3, reviews: 58, busy: 82, status: 'municipal', hours: '۹ تا ۲۱', tags: ['group', 'fun', 'food'], mins: 60, desc: 'راسته‌های قدیمی، ماهی‌فروش‌ها و آش‌های محلی.', amen: ['خوراکی محلی', 'خرید'] }),
  P('pardis', 'سینما پردیس', 'cinema', -0.0067, 0.0127, { price: 2, rating: 4.2, reviews: 47, busy: 60, hours: '۱۴ تا ۲۴', tags: ['fun', 'group', 'date', 'night'], mins: 150, desc: 'سه سالن، صندلی‌های راحت و سانس شب پنجشنبه.', amen: ['رزرو آنلاین', 'بوفه'] }),
  P('azadi', 'سینما آزادی', 'cinema', 0.0088, -0.0024, { price: 1, rating: 3.9, reviews: 22, busy: 35, hours: '۱۶ تا ۲۳', tags: ['fun', 'solo', 'group'], mins: 150, desc: 'سینمای قدیمی شهر با بلیت ارزون‌تر روزهای دوشنبه.', amen: ['تخفیف دانشجویی'] }),
  P('pixel', 'گیم‌نت پیکسل', 'fun', -0.0011, 0.0063, { price: 1, rating: 4.3, reviews: 39, busy: 70, status: 'verified', hours: '۱۰ تا ۲۴', tags: ['fun', 'active', 'group', 'solo', 'night'], mins: 60, desc: 'کنسول‌های جدید و فیفا تیمی؛ ساعتی و ارزون.', amen: ['PS5', 'تورنمنت آخر هفته'] }),
  P('escape', 'اتاق فرار رمز', 'fun', -0.0098, 0.0034, { price: 2, rating: 4.8, reviews: 66, busy: 55, isNew: true, hours: '۱۲ تا ۲۴', tags: ['fun', 'group', 'active'], mins: 90, desc: 'سناریوی ترسناک و معمایی؛ برای ۴ تا ۶ نفر.', amen: ['رزرو', 'دو سناریو'] }),
  P('bowling', 'بولینگ ستاره', 'fun', 0.0119, -0.0094, { price: 3, rating: 4.1, reviews: 29, busy: 40, hours: '۱۴ تا ۲۴', tags: ['fun', 'group', 'active', 'date'], mins: 90, desc: 'شش خط بولینگ و بیلیارد؛ آخر هفته‌ها شلوغ.', amen: ['بیلیارد', 'کافه'] }),
  P('arash', 'سالن ورزشی آرش', 'sport', -0.0041, -0.0057, { price: 2, rating: 4.2, reviews: 31, busy: 62, status: 'verified', hours: '۷ تا ۲۳', tags: ['active', 'group'], mins: 90, desc: 'فوتسال، والیبال و بدنسازی؛ سانس دانشجویی ارزون‌تره.', amen: ['رختکن', 'سانس دانشجویی'] }),
  P('pool', 'استخر المپیک', 'sport', 0.0076, 0.0141, { price: 2, rating: 4.0, reviews: 53, busy: 45, hours: '۸ تا ۲۲', tags: ['active', 'solo'], mins: 90, desc: 'استخر سرپوشیده؛ سانس‌های جدا برای آقایون و خانم‌ها.', amen: ['سونا', 'جکوزی'] }),
  P('lib', 'کتابخانهٔ مرکزی', 'culture', -0.0016, -0.0029, { price: 0, rating: 4.5, reviews: 40, busy: 48, status: 'municipal', hours: '۸ تا ۲۰', tags: ['quiet', 'solo', 'study'], mins: 120, desc: 'سالن مطالعهٔ ساکت با نور خوب؛ شب امتحان پر می‌شه.', amen: ['سالن مطالعه', 'رایگان'] }),
  P('gallery', 'گالری نگاه', 'culture', 0.0062, -0.0071, { price: 0, rating: 4.4, reviews: 18, busy: 15, isNew: true, hours: '۱۶ تا ۲۱', tags: ['quiet', 'solo', 'date'], mins: 45, desc: 'نمایشگاه‌های کوچیک عکس و نقاشی؛ هر دو هفته عوض می‌شه.', amen: ['ورود رایگان'] }),
  P('music', 'خانهٔ موسیقی', 'culture', -0.0129, 0.0082, { price: 1, rating: 4.5, reviews: 21, busy: 28, hours: '۱۷ تا ۲۲', tags: ['quiet', 'group', 'night'], mins: 90, desc: 'اجرای زندهٔ آکوستیک آخر هفته‌ها؛ ظرفیت کمه.', amen: ['اجرای زنده'] }),
];

export const PRICE_LABEL = ['رایگان', 'اقتصادی', 'متوسط', 'گران'];
export const STATUS_LABEL = {
  verified: 'مالکیت تأییدشده',
  partner: 'همکار رسمی ولوفان',
  unclaimed: 'اطلاعات عمومی · مالک ثبت نشده',
  municipal: 'جاذبه شهری · مدیریت شهرداری',
  nature: 'جاذبه طبیعی · رایگان',
};

/** Distance in metres (haversine). */
export function distance(a, b) {
  const R = 6371000;
  const toR = (d) => (d * Math.PI) / 180;
  const dLat = toR(b.lat - a.lat);
  const dLng = toR(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toR(a.lat)) * Math.cos(toR(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

export const walkMinutes = (m) => Math.max(1, Math.round(m / 75));

export const fa = (n) => String(n).replace(/[0-9]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]).replace('.', '٫');

/* ---------- Discover lists ---------- */
export const DISCOVER_SORTS = [
  { id: 'cheap', label: 'اقتصادی‌ترین', hint: 'جیب دانشجو در امان', sort: (a, b) => a.price - b.price || b.rating - a.rating },
  { id: 'busy', label: 'شلوغ‌ترین', hint: 'الان همه اینجان', sort: (a, b) => b.busy - a.busy },
  { id: 'top', label: 'محبوب‌ترین', hint: 'بالاترین امتیاز', sort: (a, b) => b.rating - a.rating || b.reviews - a.reviews },
  { id: 'near', label: 'نزدیک‌ترین', hint: 'تا دانشگاه پیاده', sort: null },
  { id: 'quiet', label: 'خلوت‌ترین', hint: 'برای درس و تمرکز', sort: (a, b) => a.busy - b.busy },
  { id: 'pricey', label: 'گران‌ترین', hint: 'برای جشن‌های خاص', sort: (a, b) => b.price - a.price || b.rating - a.rating },
  { id: 'new', label: 'تازه‌ها', hint: 'تازه به ولوفان اضافه شدن', sort: (a, b) => Number(b.isNew) - Number(a.isNew) || b.rating - a.rating, filter: (p) => p.isNew },
];

/* ---------- Smart assistant: five question packs, one picked at random each time ---------- */
export const AI_PACKS = [
  {
    id: 'after-class',
    title: 'کلاس تموم شد',
    hello: 'استاد بالاخره گفت «خسته نباشید». پنج تا سؤال الکی‌جدی می‌پرسم، یه جا پیشنهاد می‌دم.',
    q: [
      { k: 'time', q: 'تا کلاس بعدی چقدر وقت داری؟', o: [['30', 'نیم ساعت، دارم می‌دوم'], ['90', 'یکی دو ساعت، خیالم راحته'], ['eve', 'کلاس دیگه‌ای نیست، آزادِ آزاد']] },
      { k: 'people', q: 'چند نفرید؟', o: [['solo', 'خودم و خودم'], ['few', 'دو سه تا رفیق'], ['many', 'کل کلاس داره میاد']] },
      { k: 'mood', q: 'مغزت الان در چه وضعیه؟', o: [['tired', 'هنگ کرده، یه جای آروم'], ['energy', 'پرم، باید تخلیه شم'], ['hungry', 'شکمم داره سخنرانی می‌کنه'], ['bored', 'حوصله‌م از اسلاید ۴۰ پرید']] },
      { k: 'weather', q: 'بیرون چه خبره؟', o: [['sun', 'آفتابیه، حیفه بمونیم تو'], ['cool', 'ابری و خنک'], ['rain', 'بارون بابل، طبق معمول']] },
      { k: 'budget', q: 'وضع جیب؟', o: [['free', 'خالیِ خالی'], ['cheap', 'یه چیزایی هست'], ['any', 'تازه پول توجیبی رسیده']] },
    ],
  },
  {
    id: 'exam',
    title: 'فصل امتحان',
    hello: 'فصل امتحانه و همه زامبی شدن. بیا یه جایی پیدا کنیم که یا درس بخونی یا فرار کنی.',
    q: [
      { k: 'mood', q: 'الان دقیقاً چی لازم داری؟', o: [['tired', 'یه گوشهٔ ساکت برای جزوه'], ['bored', 'فرار از جزوه'], ['hungry', 'سوخت مغز (غذا)'], ['energy', 'یه کم تحرک تا خوابم نبره']] },
      { k: 'time', q: 'امتحان بعدی کیه؟', o: [['30', 'فردا صبح، وقت ندارم'], ['90', 'پس‌فردا، یه کم وقت هست'], ['eve', 'هفتهٔ بعد، فعلاً بی‌خیال']] },
      { k: 'people', q: 'گروه مطالعه داری؟', o: [['solo', 'نه، تنها بهتر می‌خونم'], ['few', 'دو سه نفریم'], ['many', 'یه گروه بزرگیم (و فقط حرف می‌زنیم)']] },
      { k: 'budget', q: 'بودجهٔ قهوهٔ شب امتحان؟', o: [['free', 'صفر، فقط آب'], ['cheap', 'یه قهوهٔ ساده'], ['any', 'هرچی باشه، شب امتحانه']] },
      { k: 'weather', q: 'هوا چطوره؟', o: [['sun', 'آفتابی'], ['cool', 'ابری'], ['rain', 'بارونی، مود درس']] },
    ],
  },
  {
    id: 'broke',
    title: 'آخر ماه',
    hello: 'آخر ماهه و حساب بانکی داره گریه می‌کنه. اشکال نداره، با کم‌خرجم می‌شه خوش گذروند.',
    q: [
      { k: 'budget', q: 'دقیقاً چقدر بی‌پولی؟', o: [['free', 'حتی کارت بلیت اتوبوس هم خالیه'], ['cheap', 'در حد یه چای'], ['any', 'نه بابا، شوخی کردم']] },
      { k: 'mood', q: 'حالت به چی نزدیک‌تره؟', o: [['tired', 'لاک‌پشت خسته'], ['energy', 'سنجاب کافئین‌زده'], ['hungry', 'گرسنه مثل خوابگاهیِ ساعت ۲ شب'], ['bored', 'بی‌حوصله مثل کلاس ساعت ۸']] },
      { k: 'people', q: 'با کی؟', o: [['solo', 'تنها'], ['few', 'با بچه‌ها'], ['many', 'کل گروه تلگرامی']] },
      { k: 'weather', q: 'آسمون بابل امروز؟', o: [['sun', 'آفتابی (معجزه!)'], ['cool', 'خنک و ابری'], ['rain', 'بارون، مثل همیشه']] },
      { k: 'time', q: 'چقدر وقت داری؟', o: [['30', 'یه ربع، نیم ساعت'], ['90', 'یکی دو ساعت'], ['eve', 'تا شب']] },
    ],
  },
  {
    id: 'weekend',
    title: 'آخر هفته',
    hello: 'پنجشنبه‌ست و خوابگاه خالی شده. نذار آخر هفته با اسکرول تموم شه.',
    q: [
      { k: 'time', q: 'برنامهٔ آخر هفته؟', o: [['30', 'فقط یه سر بیرون'], ['90', 'یه عصر خوب'], ['eve', 'کل روز رو می‌خوام']] },
      { k: 'mood', q: 'وایبت امروز؟', o: [['energy', 'ماجراجویی'], ['tired', 'چیل کامل'], ['bored', 'یه چیز متفاوت'], ['hungry', 'تور خوراکی']] },
      { k: 'people', q: 'اکیپ؟', o: [['solo', 'تک‌نفره'], ['few', 'دو سه نفر'], ['many', 'اکیپ کامل']] },
      { k: 'weather', q: 'هواشناسی ذهنی‌ت چی می‌گه؟', o: [['sun', 'آفتاب'], ['cool', 'ابر'], ['rain', 'بارون']] },
      { k: 'budget', q: 'خرج؟', o: [['free', 'رایگان'], ['cheap', 'کم‌خرج'], ['any', 'مهم نیست']] },
    ],
  },
  {
    id: 'rainy',
    title: 'روز بارونی',
    hello: 'شمالی‌ها می‌دونن: بارون دلیل موندن تو خونه نیست. بیا ببینیم کجا بریم.',
    q: [
      { k: 'weather', q: 'بارون چقدره؟', o: [['rain', 'سیل! سقف لازمم'], ['cool', 'نم‌نم، قابل تحمل'], ['sun', 'بند اومده، آفتاب زده']] },
      { k: 'mood', q: 'با این هوا دلت چی می‌خواد؟', o: [['tired', 'چای و پنجره'], ['hungry', 'یه غذای داغ'], ['bored', 'یه سرگرمی سرپوشیده'], ['energy', 'تحرک، حتی زیر بارون']] },
      { k: 'people', q: 'چند نفر زیر یه چتر؟', o: [['solo', 'خودم'], ['few', 'دو سه نفر'], ['many', 'کلی آدم']] },
      { k: 'time', q: 'تا کی؟', o: [['30', 'کوتاه'], ['90', 'یکی دو ساعت'], ['eve', 'تا بارون بند بیاد']] },
      { k: 'budget', q: 'بودجه؟', o: [['free', 'هیچی'], ['cheap', 'کم'], ['any', 'آزاد']] },
    ],
  },
];

export const WHY = {
  calm: 'آروم و دنجه',
  active: 'پر از جنب‌وجوشه',
  food: 'غذا داره',
  fun: 'سرگرمت می‌کنه',
  sun: 'آفتاب رو از دست نمی‌دی',
  indoor: 'سقف داره، خیس نمی‌شی',
  group: 'جا برای جمع داره',
  solo: 'تنهایی هم خوش می‌گذره',
  free: 'رایگانه',
  cheap: 'به‌صرفه‌ست',
  long: 'برای یه عصر کامل',
  study: 'برای درس خوندن خوبه',
};

/** The assistant's simple rules (beta). */
export function scorePlace(p, ans, meters) {
  let sc = 0;
  const r = [];
  const t = new Set(p.tags);
  const { mood, weather, time, people, budget } = ans;
  if (mood === 'tired') {
    if (t.has('quiet')) { sc += 5; r.push(t.has('study') ? 'study' : 'calm'); }
    if (t.has('active')) sc -= 3;
  }
  if (mood === 'energy') {
    if (t.has('active')) { sc += 5; r.push('active'); }
    if (t.has('quiet') && !t.has('active')) sc -= 2;
  }
  if (mood === 'hungry') {
    if (t.has('food')) { sc += 7; r.push('food'); } else sc -= 3;
  }
  if (mood === 'bored' && (t.has('fun') || t.has('active'))) { sc += 5; r.push('fun'); }
  if (weather === 'rain') {
    if (t.has('outdoor')) sc -= 100;
    else { sc += 3; r.push('indoor'); }
  }
  if (weather === 'sun' && t.has('outdoor')) { sc += 3; r.push('sun'); }
  if (time === '30') {
    if (p.mins > 45) sc -= 6;
    if (meters > 900) sc -= 5;
  }
  if (time === '90' && p.mins >= 45 && p.mins <= 120) sc += 2;
  if (time === 'eve' && p.mins >= 90) { sc += 3; r.push('long'); }
  if (people === 'many') {
    if (t.has('group')) { sc += 2; r.push('group'); } else sc -= 8;
  }
  if (people === 'few' && t.has('group')) sc += 1;
  if (people === 'solo' && t.has('solo')) { sc += 2; r.push('solo'); }
  if (budget === 'free') {
    if (p.price === 0) { sc += 2; r.push('free'); } else sc -= 10;
  }
  if (budget === 'cheap') {
    if (p.price >= 2) sc -= 4;
    else { sc += 1; r.push(p.price === 0 ? 'free' : 'cheap'); }
  }
  if (meters <= 800) { sc += 1; r.push('near'); }
  sc += (p.rating - 4) * 0.8;
  return { p, sc, r: [...new Set(r)].slice(0, 3) };
}

/* ---------- Look & feel ---------- */
export const PALETTES = [
  { id: 'pastel', name: 'پاستلی', note: 'کرم و آبی آسمانی، همون حس اول', sw: ['#FAF8F3', '#A8C9B0', '#F1D8C5', '#343B43'] },
  { id: 'caspian', name: 'خزر', note: 'آبی‌سبز دریا و شن ساحل', sw: ['#F3F7F6', '#5FA8A0', '#EFD3A0', '#18343A'] },
  { id: 'sunset', name: 'غروب', note: 'مرجانی گرم و کرم', sw: ['#FFF7F1', '#EE8F70', '#F6C97F', '#3A2B26'] },
  { id: 'forest', name: 'جنگل هیرکانی', note: 'سبز خزه‌ای و خاک', sw: ['#F4F5EE', '#6F9A62', '#D9BE86', '#222C24'] },
  { id: 'lilac', name: 'یاسی', note: 'بنفش ملایم و صورتی کم‌رنگ', sw: ['#F8F6FC', '#A895E0', '#F1C3D6', '#2C2838'] },
  { id: 'mono', name: 'مینیمال', note: 'خاکستری‌های تمیز، بدون رنگ اضافه', sw: ['#F6F6F7', '#B9BCC4', '#E3E4E8', '#1C1C1E'] },
];

export const INTERESTS = ['کافه‌گردی', 'طبیعت', 'بازی و گیم', 'سینما', 'کتاب', 'ورزش', 'غذای محلی', 'موسیقی زنده', 'عکاسی', 'تاریخ و بنای قدیمی', 'دورهمی', 'درس‌خوندن بیرون'];

export const NOTIFICATIONS = [
  { id: 1, title: 'غافلگیری امروز آماده‌ست', body: 'تا ساعت ۲۳ وقت داری بازش کنی.', time: '۱۰ دقیقه پیش', unread: true },
  { id: 2, title: 'کافه بلوط الان خلوته', body: 'از جاهای ذخیره‌شده‌ت؛ شلوغی زیر ۳۰٪.', time: '۱ ساعت پیش', unread: true },
  { id: 3, title: 'یه قدم تا «کافه‌گرد»', body: 'یه کافهٔ دیگه ذخیره کن، ۶۰ امتیاز بگیر.', time: 'دیروز', unread: false },
  { id: 4, title: 'جای تازه نزدیکت', body: 'اتاق فرار رمز به ولوفان اضافه شد.', time: '۲ روز پیش', unread: false },
];

export const SURPRISE = {
  venue: 'baloot',
  title: 'دو قهوه بخر، سومی مهمون ما',
  sub: 'فقط امروز، فقط برای دانشجوها',
  code: 'VF-7Q4K',
  capacity: 100,
  used: 62,
  endsHour: 23,
  conds: ['با ارائهٔ کارت دانشجویی معتبر', 'قهوهٔ سوم از ارزان‌ترین قلم سفارش', 'هر نفر یک بار در روز', 'سقف استفاده: [اعلام کسب‌وکار]'],
  steps: [
    ['نگه دار تا باز شه', 'کد امروزت فقط برای خودته.'],
    ['برو سراغ مکان', 'مسیر و ساعت کاری رو همین‌جا می‌بینی.'],
    ['کد رو نشون بده', 'صندوق‌دار کد یا بارکد رو اسکن می‌کنه.'],
  ],
  past: [
    { day: 'دیروز', title: 'بلیت دوم سینما نصف قیمت', venue: 'سینما پردیس', used: 100 },
    { day: '۲ روز پیش', title: 'یه ساعت گیم رایگان', venue: 'گیم‌نت پیکسل', used: 87 },
    { day: '۳ روز پیش', title: 'دسر رایگان با هر غذا', venue: 'رستوران سرو', used: 74 },
  ],
};

/** What to show under the user's name: their university, school, or a plain label. */
export function orgName(user) {
  if (!user || user.role === 'regular') return 'کاربر ولوفان';
  if (user.role === 'pupil') return user.school || 'دانش‌آموز';
  if (user.uniName) return user.uniName;
  return (UNIVERSITIES.find((u) => u.id === user.uni) || UNIVERSITIES[0]).name;
}
