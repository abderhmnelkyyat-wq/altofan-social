// ==========================================================
//  الطوفان سوشيال — اتصال الموقع بالباك-إند
// ==========================================================
//  كان هنا إعداد Supabase. بقى الموقع بيتكلم مع الـWorker بتاع
//  الطوفان مباشرة: https://altofan.abderhmnelkyyat.workers.dev
//
//  تسجيل الدخول بيشتغل بحسابات حقيقية محفوظة في قاعدة بيانات
//  الـWorker، والجلسة بتفضل محفوظة على الجهاز (localStorage)
//  لحد ما العميل يعمل خروج أو تنتهي مدة الجلسة (30 يوم).
// ==========================================================

const ALTOFAN_API = {
  base: "https://altofan.abderhmnelkyyat.workers.dev"
};

// الاتصال جاهز — مفيش أي إعداد مطلوب من صاحب الموقع.
const ALTOFAN_DB_READY = true;

const ALTOFAN_TOKEN_KEY = "altofan_token";

function altofanToken() {
  try {
    return localStorage.getItem(ALTOFAN_TOKEN_KEY) || "";
  } catch (error) {
    return "";
  }
}

function altofanSetToken(token) {
  try {
    if (token) localStorage.setItem(ALTOFAN_TOKEN_KEY, token);
    else localStorage.removeItem(ALTOFAN_TOKEN_KEY);
  } catch (error) {
    /* التخزين مقفول في المتصفح — الجلسة هتفضل في الصفحة بس */
  }
}

// نداء واحد للـAPI: بيرجّع { ok, status, data }
async function altofanApi(path, options) {
  options = options || {};

  const headers = { "content-type": "application/json" };
  const token = altofanToken();
  if (token) headers.authorization = "Bearer " + token;

  let response;
  try {
    response = await fetch(ALTOFAN_API.base + path, {
      method: options.method || "GET",
      headers,
      body: options.body ? JSON.stringify(options.body) : undefined
    });
  } catch (error) {
    return { ok: false, status: 0, data: { message: "مش قادر أوصل للسيرفر. اتأكد من النت وجرّب تاني." } };
  }

  let data = {};
  try {
    data = await response.json();
  } catch (error) {
    data = {};
  }

  return { ok: response.ok, status: response.status, data };
}
