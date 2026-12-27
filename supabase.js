// ==========================================================
//  الطوفان سوشيال — إعدادات قاعدة البيانات
// ==========================================================
//
//  لحد ما تحط البيانات هنا، الموقع بيشتغل عادي:
//  تسجيل الدخول ولوحة التحكم بيبقوا مخفيين، ومفيش أي محاولة
//  اتصال بأي سيرفر. مفيش أخطاء ومفيش حاجات شكلها شغالة وهي مش شغالة.
//
//  أول ما تجهّز المشروع الجديد على supabase.com:
//    1. افتح المشروع → Settings → API
//    2. خُد Project URL وحطه في url تحت
//    3. خُد الـ anon / publishable key وحطه في key تحت
//    4. نفّذ ملف supabase-schema.sql في SQL Editor (مرة واحدة)
//
//  مثال:
//    url: "https://abcdefghijklm.supabase.co",
//    key: "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
//
//  ملاحظة: الـ anon key مش سر، هو مصمم يبقى في المتصفح.
//  الأمان الحقيقي بييجي من صلاحيات الجداول (RLS) اللي في
//  supabase-schema.sql — مش من إخفاء المفتاح.
// ==========================================================

const ALTOFAN_SUPABASE = {
  url: "",
  key: ""
};

// هل البيانات اتحطت؟
const ALTOFAN_DB_READY = Boolean(
  ALTOFAN_SUPABASE.url.trim() && ALTOFAN_SUPABASE.key.trim()
);

let supabaseClient = null;
let supabaseLoading = null;

// بنحمّل مكتبة Supabase وقت الحاجة بس،
// عشان الصفحة متعملش أي طلب شبكة وهي مش متوصّلة.
function getSupabaseClient() {
  if (!ALTOFAN_DB_READY) {
    return Promise.reject(new Error("قاعدة البيانات مش متوصّلة"));
  }

  if (supabaseClient) return Promise.resolve(supabaseClient);

  if (!supabaseLoading) {
    supabaseLoading = import(
      "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm"
    ).then((mod) => {
      supabaseClient = mod.createClient(
        ALTOFAN_SUPABASE.url.trim(),
        ALTOFAN_SUPABASE.key.trim()
      );
      return supabaseClient;
    });
  }

  return supabaseLoading;
}
