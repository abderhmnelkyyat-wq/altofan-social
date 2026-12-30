/* ============ app configuration — change the name here only ============ */
const CONFIG = {
  appName: 'نور',
  appSub: 'رفيق المسلم',
  tagline: 'قرآن • أذكار • أحاديث • تفسير الأحلام',
  version: '1.0.0',
  icon: './icons/icon-192.png',
  audioBase: 'https://everyayah.com/data/',
  reciters: [
    { id: 'Alafasy_128kbps', name: 'مشاري العفاسي' },
    { id: 'Abdul_Basit_Murattal_192kbps', name: 'عبد الباسط عبد الصمد (مرتّل)' },
    { id: 'Abdul_Basit_Mujawwad_128kbps', name: 'عبد الباسط عبد الصمد (مجوّد)' },
    { id: 'Husary_128kbps', name: 'محمود خليل الحصري' },
    { id: 'Minshawy_Murattal_128kbps', name: 'محمد صديق المنشاوي' },
    { id: 'MaherAlMuaiqly128kbps', name: 'ماهر المعيقلي' },
    { id: 'Hudhaify_128kbps', name: 'علي الحذيفي' },
    { id: 'Abdurrahmaan_As-Sudais_192kbps', name: 'عبد الرحمن السديس' },
    { id: 'Abu_Bakr_Ash-Shaatree_128kbps', name: 'أبو بكر الشاطري' },
    { id: 'Hani_Rifai_192kbps', name: 'هاني الرفاعي' },
    { id: 'Abdullah_Basfar_192kbps', name: 'عبد الله بصفر' },
    { id: 'Ghamadi_40kbps', name: 'سعد الغامدي' }
  ],
  // تطبيقاتنا — add entries here, the screen builds itself
  apps: [
    {
      name: 'ألحان الخير',
      desc: 'أغاني وأناشيد رمضان والعيد والمدح النبوي في تطبيق واحد',
      icon: './icons/app-alhan.png',
      url: 'https://abderhmnelkyyat-wq.github.io/altofan-social/alhan/'
    }
  ],
  sources: [
    { k: 'القرآن الكريم', v: 'النص العثماني — مشروع تنزيل Tanzil.net (نسخة ١٫١، ١١٤ سورة و٦٢٣٦ آية)، منقول حرفيًا بعلامات الوقف والسجود، مع ذكر المصدر كما تشترط رخصة تنزيل' },
    { k: 'التفسير', v: 'التفسير الميسر — مجمع الملك فهد لطباعة المصحف الشريف (٦٢٣٦ آية)' },
    { k: 'التلاوات', v: 'everyayah.com — ١٢ قارئًا، آية بآية' },
    { k: 'الأحاديث', v: 'sunnah.com عبر مجموعة AhmedBaset/hadith-json، والتخريج من fawazahmed0/hadith-api' },
    { k: 'الأذكار', v: 'حصن المسلم — سعيد بن علي بن وهف القحطاني (مع التخريج)' },
    { k: 'الأدعية والأسماء', v: 'open-azkar (رخصة CC0)' },
    { k: 'تفسير الأحلام', v: 'منتخب الكلام في تفسير الأحلام — المكتبة الشاملة (كتاب ٢١٦١٥) عبر OpenITI' },
    { k: 'المواقيت والقبلة', v: 'حساب محلي بمكتبة adhan (batoulapps) — بدون إنترنت' }
  ]
};
