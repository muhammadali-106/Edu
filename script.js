/* ==========================================================================
   EDUVERSE — Complete Vanilla JavaScript Platform Engine
   Pure ES6+ | No Frameworks | LocalStorage Demo + Backend API Contracts
   ========================================================================== */

(() => {
  'use strict';

  /**
   * 1. EASY-TO-EDIT COURSE PRICES (in Uzbek so'm)
   * Modify prices here or via the Admin Dashboard (persisted in localStorage).
   */
  const COURSE_PRICES = {
    frontend: 790000,
    backend: 950000,
    smm: 590000,
    kiberxavfsizlik: 1290000,
    logistika: 690000,
    ai: 1390000,
    vibecoding: 650000,
    robototexnika: 1150000,
    fullstack: 1490000
  };

  /**
   * 2. BACKEND INTEGRATION CONTRACTS (FUTURE SECURE SERVER)
   * IMPORTANT SECURITY RULE:
   * - Never place a Telegram Bot Token in frontend JavaScript.
   * - Never send direct browser requests to api.telegram.org.
   * - Real payment approval, admin privileges, and video URL authorization
   *   must be verified on a secure backend server.
   */
  // Public Supabase client config (safe to expose anonKey; NEVER put service_role or bot token here)
  const SUPABASE_CONFIG = {
    url: 'https://rqzzajecazxvdlfbzarp.supabase.co', // Masalan: 'https://xyzcompany.supabase.co'
    anonKey: 'sb_publishable_7wKrwEO_Rfkm7pRySQxN6g_mVU1u1s7' // Masalan: 'eyJhbGciOi...'
  };

  function isLiveBackendConfigured() {
    return Boolean(SUPABASE_CONFIG.url && SUPABASE_CONFIG.anonKey && window.location.protocol.startsWith('http'));
  }

  async function apiRequest(endpoint, method = 'GET', body = null) {
    const token = state.accessToken || '';
    const res = await fetch(endpoint, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {})
      },
      ...(body ? { body: JSON.stringify(body) } : {})
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.error || `Server xatosi (${res.status})`);
    }
    return data;
  }

  const BACKEND_API_CONTRACTS = {
    createPaymentRequest: '/api/payment-request',
    getPaymentStatus: '/api/payment-status',
    getAdminPayments: '/api/admin/payments',
    approvePayment: '/api/admin/approve-payment',
    rejectPayment: '/api/admin/reject-payment',
    sendTelegram: '/api/telegram/send',
    getLessonAccess: '/api/lessons/access'
  };

  // Simulated Telegram notification formatter (DEMO ONLY)
  function buildTelegramNotificationPreview(payment) {
    return [
      '🔔 [DEMO SIMULYATSIYA — REAL TELEGRAM BOT BACKEND ORQALI ISHLAYDI]',
      'YANGI TO\'LOV SO\'ROVI',
      `O'quvchi: ${payment.studentName}`,
      `Telefon: ${payment.phone}`,
      `Email: ${payment.email}`,
      `Kurs: ${payment.courseName}`,
      `Narx: ${formatSum(payment.price)}`,
      `To'lov ma'lumoti: ${payment.reference}`,
      `To'lov ID: ${payment.id}`,
      `Sana: ${payment.date}`,
      'Holat: Kutilmoqda',
      'Admin panelga kirib to\'lovni tekshiring.'
    ].join('\n');
  }

  // Server-side API integration functions (calls Vercel serverless endpoints when deployed)
  async function sendTelegramEvent(eventType, payload = {}) {
    if (!window.location.protocol.startsWith('http')) {
      return { ok: false, error: "Lokal fayl (file://) rejimida server API ishlamaydi. Saytni Vercelga deploy qiling." };
    }
    try {
      const data = await apiRequest(BACKEND_API_CONTRACTS.sendTelegram, 'POST', { eventType, payload });
      return { ok: true, data };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }

  async function submitPaymentRequestToBackend(payload) {
    if (isLiveBackendConfigured()) {
      try {
        const data = await apiRequest(BACKEND_API_CONTRACTS.createPaymentRequest, 'POST', {
          courseId: payload.courseId,
          paymentReference: payload.reference,
          receiptUrl: payload.receiptName
        });
        return { ok: true, mode: 'SUPABASE_VERCEL', data };
      } catch (err) {
        return { ok: false, error: err.message };
      }
    }
    // Fallback to /api/telegram/send on Vercel when Supabase env is not yet configured
    return sendTelegramEvent('NEW_PAYMENT_REQUEST', {
      ...payload,
      priceFormatted: formatSum(payload.price)
    });
  }

  async function approvePaymentOnBackend(paymentId) {
    if (!isLiveBackendConfigured()) {
      return { mode: 'UNCONFIGURED_LOCAL' };
    }
    return apiRequest(BACKEND_API_CONTRACTS.approvePayment, 'POST', { paymentId });
  }

  async function rejectPaymentOnBackend(paymentId, reason) {
    if (!isLiveBackendConfigured()) {
      return { mode: 'UNCONFIGURED_LOCAL' };
    }
    return apiRequest(BACKEND_API_CONTRACTS.rejectPayment, 'POST', { paymentId, reason });
  }

  /**
   * 3. PROTECTED VIDEO TOKEN ENCODING (FRONTEND DEMO)
   * Raw YouTube embed URLs are NOT stored in plain text in the DOM before authorization.
   * Video IDs below are verified educational videos from official channels (freeCodeCamp, Simplilearn, Tech With Tim, etc.).
   * Tokens are decoded ONLY when `isUnlocked === true`.
   */
  function encodeVideoToken(videoId, startSec) {
    return btoa(`${videoId}|${startSec}`);
  }

  function decodeProtectedVideo(token, isUnlocked) {
    if (!isUnlocked || !token) return null;
    try {
      const [videoId, startSec] = atob(token).split('|');
      return `https://www.youtube.com/embed/${videoId}?start=${startSec || 0}&rel=0`;
    } catch (_) {
      return null;
    }
  }

  // Helper to generate 30 structured lessons (10 in Module 1, 20 in Module 2) per course
  function buildThirtyLessons(courseKey, videoId, m1Topics, m2Topics) {
    const lessons = [];
    m1Topics.forEach((topic, idx) => {
      lessons.push({
        id: `${courseKey}-m1-${idx + 1}`,
        module: 1,
        number: idx + 1,
        title: `${idx + 1}-dars: ${topic}`,
        description: `1-modul doirasida "${topic}" mavzusining nazariy asoslari va ilk amaliy mashg'uloti.`,
        duration: `${14 + (idx % 4) * 4} daqiqa`,
        videoToken: encodeVideoToken(videoId, idx * 360)
      });
    });
    m2Topics.forEach((topic, idx) => {
      lessons.push({
        id: `${courseKey}-m2-${idx + 1}`,
        module: 2,
        number: idx + 11,
        title: `${idx + 11}-dars: ${topic}`,
        description: `2-modul amaliy bosqichi: "${topic}" bo'yicha real loyiha va professional texnikalar.`,
        duration: `${18 + (idx % 5) * 4} daqiqa`,
        videoToken: encodeVideoToken(videoId, (idx + 10) * 420)
      });
    });
    return lessons;
  }

  // 4. DEFAULT 9 COURSE CATEGORIES (COMPLETE DATA)
  const DEFAULT_COURSES = [
    {
      id: 'frontend',
      category: 'Frontend Development',
      icon: '🎨',
      title: 'Frontend Development: HTML5, CSS3, JavaScript & React',
      shortDesc: "Zamonaviy, tezkor va moslashuvchan veb-interfeyslar yaratishni noldan o'rganing.",
      fullDesc: "Ushbu kurs sizni noldan professional Frontend dasturchi darajasiga olib chiqadi. Siz semantik HTML5, zamonaviy CSS3 (Grid, Flexbox, animatsiyalar), chuqurlashtirilgan JavaScript ES6+ va real loyihalarni yaratishni o'rganasiz.",
      objectives: [
        "Har qanday qurilmaga moslashuvchi (Responsive) veb-saytlar tuzish",
        "JavaScript DOM, Eventlar va REST API bilan ishlash",
        "Git, GitHub va zamonaviy komponent arxitekturasini qo'llash",
        "Portfolio uchun 5 ta mukammal veb-loyiha yaratish"
      ],
      skills: ['HTML5', 'CSS3 / SASS', 'JavaScript ES6+', 'REST API', 'Git & GitHub', 'UI Animatsiyalar'],
      instructor: { name: 'Sardorbek Alimov', role: 'Senior Frontend Engineer (7+ yil tajriba)' },
      price: COURSE_PRICES.frontend,
      durationHours: 42,
      durationLabel: '42 soat',
      level: "Boshlang'ich",
      popularity: 98,
      createdAt: '2026-10-01',
      image: 'https://images.unsplash.com/photo-1509966756634-9c23dd6e6815?auto=format&fit=crop&w=1000&q=80',
      lessons: buildThirtyLessons('frontend', 'zJSY8tbf_ys', [
        'Web dasturlashga kirish va VS Code sozlash', 'HTML5 semantik teglari va tuzilma', 'Formalar, jadvallar va SEO asoslari',
        'CSS3 selektorlar va Box Model', 'Flexbox bilan moslashuvchan joylashuv', 'CSS Grid tizimi va murakkab maketlar',
        'Responsive dizayn va Media Query', 'CSS oʻzgaruvchilar va Glassmorphism', 'CSS Transition va Keyframe animatsiyalar', '1-modul yakuniy loyihasi: Landing Page'
      ], [
        'JavaScript asoslari: oʻzgaruvchilar va turlar', 'Operatorlar va shartli mantiq', 'Sikllar va funksiyalar arxitekturasi',
        'Massivlar va obyektlar bilan ishlash', 'Higher-order funksiyalar (map, filter, reduce)', 'DOM daraxti va elementlarni boshqarish',
        'Event Delegation va formalar validatsiyasi', 'LocalStorage va SessionStorage', 'Asinxron JS: Promise va Async/Await', 'Fetch API va JSON maʼlumotlar',
        'Xatolarni ushlash (try/catch) va Debugging', 'ES6+ Modullar va Clean Code', 'Interaktiv Savatcha va Filtr tizimi', 'Ob-havo ilovasi (Real API)',
        'Kanban doskasi (Drag & Drop)', 'Dark/Light rejim arxitekturasi', 'Veb-sayt tezligini optimallashtirish', 'Git va GitHub bilan jamoaviy ish',
        'Saytni Netlify/Vercelga joylash', 'Yakuniy imtihon va Portfolio taqdimoti'
      ])
    },
    {
      id: 'backend',
      category: 'Backend Development',
      icon: '⚙️',
      title: 'Backend Development: Node.js, Express va Maʼlumotlar Bazasi',
      shortDesc: "Kuchli server arxitekturasi, xavfsiz APIlar va ma'lumotlar bazasini boshqarish.",
      fullDesc: "Backend dasturlash kursi orqali server tomonidagi mantiq, RESTful API yaratish, JWT autentifikatsiya, PostgreSQL va MongoDB bazalari bilan ishlashni chuqur o'zlashtirasiz.",
      objectives: [
        "Node.js va Express.js da kengaytiriladigan API yaratish",
        "Ma'lumotlar bazasini loyihalash (SQL va NoSQL)",
        "JWT, bcrypt va RBAC orqali xavfsizlikni ta'minlash",
        "To'lov va Telegram bot webhooklarini serverga ulash"
      ],
      skills: ['Node.js', 'Express.js', 'MongoDB', 'PostgreSQL', 'JWT Auth', 'Docker asoslari'],
      instructor: { name: 'Otabek Tursunov', role: 'Principal Backend Architect' },
      price: COURSE_PRICES.backend,
      durationHours: 46,
      durationLabel: '46 soat',
      level: "O'rta",
      popularity: 92,
      createdAt: '2026-10-12',
      image: 'https://images.unsplash.com/photo-1528901166007-3784c7dd3653?auto=format&fit=crop&w=1000&q=80',
      lessons: buildThirtyLessons('backend', 'Oe421EPjeBE', [
        'Backend arxitekturasi va HTTP protokoli', 'Node.js Event Loop va ishlash mexanizmi', 'NPM va paketlarni boshqarish',
        'Modullar tizimi (CommonJS va ES Modules)', 'Fayl tizimi (fs) va Streamlar', 'Birinchi HTTP server yaratish',
        'Express.js ga kirish va Routing', 'Middleware tushunchasi va yozish', 'JSON va Request/Response sikli', '1-modul amaliyoti: Oddiy REST API'
      ], [
        'MVC arxitekturasi va loyiha strukturasi', 'Environment (.env) va konfiguratsiya', 'MongoDB Atlas va Mongoose modellari',
        'CRUD operatsiyalari (Create, Read, Update, Delete)', 'PostgreSQL va relatsion jadvallar', 'Parollarni xeshlash (bcrypt)',
        'JWT (JSON Web Token) autentifikatsiya', 'Role-Based Access Control (Admin/User)', 'Fayllarni yuklash (Multer)', 'Maʼlumotlarni validatsiya qilish (Joi/Zod)',
        'Rate Limiting va XSS/CORS himoyasi', 'Global xatolarni boshqarish', 'Telegram Bot API bilan backend integratsiya', 'Toʻlov tizimlari webhooklari',
        'Redis bilan keshlash asoslari', 'Unit va Integration testlar', 'API hujjatlashtirish (Swagger)', 'Docker konteynerlash asoslari',
        'VPS serverga deploy va Nginx', 'Yakuniy loyiha: E-tijorat Backend API'
      ])
    },
    {
      id: 'smm',
      category: 'SMM',
      icon: '📈',
      title: 'SMM & Digital Marketing: Target, Kontent va Strategiya',
      shortDesc: "Ijtimoiy tarmoqlarda brend yaratish, sotuvchi kontent va samarali target reklama.",
      fullDesc: "Zamonaviy SMM mutaxassisi bo'lish uchun barcha bilimlar: auditoriya tahlili, kontent-reja, kopirayting, Meta Ads Managerda professional target reklama yoqish va analitika.",
      objectives: [
        "Noldan SMM strategiya va kontent-reja tuzish",
        "Instagram, Telegram va YouTube algoritmlarini tushunish",
        "Meta Ads orqali byudjetni tejab target reklama yoqish",
        "Mijozlar bilan ishlash va oylik hisobot topshirish"
      ],
      skills: ['SMM Strategiya', 'Meta Ads Target', 'Kopirayting', 'Reels / Shorts', 'Analitika (ROI)', 'Brending'],
      instructor: { name: 'Boburmirzo Xolmatov', role: 'Digital Marketing Director' },
      price: COURSE_PRICES.smm,
      durationHours: 30,
      durationLabel: '30 soat',
      level: "Boshlang'ich",
      popularity: 89,
      createdAt: '2026-10-20',
      image: 'https://images.unsplash.com/photo-1784729553968-07da5d7b7c99?auto=format&fit=crop&w=1000&q=80',
      lessons: buildThirtyLessons('smm', 'P4deG9Cn1MM', [
        'SMM va Digital Marketing farqi', 'Maqsadli auditoriya (Avatar) yaratish', 'Raqobatchilarni chuqur tahlil qilish',
        'Brend ovozi (Tone of Voice) va qadriyatlar', 'Instagram profilini sotuvga tayyorlash', 'Telegram kanal yuritish va rivojlantirish',
        'Kontent turlari: ekspert, koʻngilochar, sotuvchi', 'Oylik kontent-reja tuzish', 'Vizual estetika va Canva asoslari', '1-modul amaliyoti: Brend strategiyasi'
      ], [
        'Sotuvchi kopirayting formulalari (AIDA, PAS)', 'Reels va qisqa videolar ssenariysi', 'Stories orqali qiziqtirish va sotuv (Progrev)',
        'Meta Business Suite sozlamalari', 'Ads Manager interfeysi va maqsadlar', 'Auditoriyalarni segmentlash va Lookalike',
        'Reklama kreativlarini tayyorlash', 'A/B test oʻtkazish texnikasi', 'Pixel va konversiyalarni kuzatish', 'Byudjetni optimallashtirish (CBO/ABO)',
        'Telegram Ads va influencer marketing', 'Lidlar bilan ishlash voronkasi', 'CTR, CPC, CPL va ROMI koʻrsatkichlari', 'Bloklanishlardan himoyalanish qoidalari',
        'B2B va B2C loyihalar farqi', 'Mijozga tijorat taklifi (KP) tayyorlash', 'Natijalar boʻyicha hisobot tuzish', 'Shaxsiy brendni rivojlantirish',
        'Frilans birjalarida mijoz topish', 'Yakuniy loyiha: Real biznes uchun SMM kompaniya'
      ])
    },
    {
      id: 'kiberxavfsizlik',
      category: 'Kiberxavfsizlik',
      icon: '🛡️',
      title: 'Kiberxavfsizlik va Ethical Hacking (Pentesting Pro)',
      shortDesc: "Tarmoqlar va veb-ilovalarni himoyalash, zaifliklarni aniqlash va axborot xavfsizligi.",
      fullDesc: "Axborot xavfsizligi mutaxassisi bo'ling! Kali Linux, tarmoq xavfsizligi, OWASP Top 10 zaifliklari, Wireshark tahlili va korporativ tizimlarni himoya qilish usullarini o'rganing.",
      objectives: [
        "Kali Linux va tarmoq tahlili vositalaridan erkin foydalanish",
        "Veb-saytlardagi SQL Injection va XSS zaifliklarini aniqlash",
        "Tarmoq trafikini kuzatish va hujumlarni bloklash",
        "Xavfsizlik auditi hisobotini tayyorlash"
      ],
      skills: ['Kali Linux', 'Nmap & Wireshark', 'OWASP Top 10', 'Network Security', 'Pentesting', 'SOC asoslari'],
      instructor: { name: 'Temurbek Nasrullayev', role: 'Lead Cybersecurity Specialist' },
      price: COURSE_PRICES.kiberxavfsizlik,
      durationHours: 48,
      durationLabel: '48 soat',
      level: 'Professional',
      popularity: 95,
      createdAt: '2026-11-01',
      image: 'https://images.unsplash.com/photo-1764452008254-eed469a4fad3?auto=format&fit=crop&w=1000&q=80',
      lessons: buildThirtyLessons('kiberxavfsizlik', 'ug8W0sFiVJo', [
        'Kiberxavfsizlikka kirish va etika qoidalari', 'Virtual laboratoriya (VirtualBox + Kali Linux)', 'Linux terminalining asosiy buyruqlari',
        'Fayl ruxsatlari va tizim foydalanuvchilari', 'TCP/IP va OSI modeli asoslari', 'IP manzillash, DNS va portlar',
        'Bash skriptlash asoslari', 'Shifrlash va xeshlash algoritmlari', 'Parol xavfsizligi va autentifikatsiya', '1-modul amaliyoti: Xavfsiz Linux muhiti'
      ], [
        'Axborot yigʻish (OSINT va Reconnaissance)', 'Nmap bilan tarmoq va portlarni skanerlash', 'Wireshark orqali paketlarni tahlil qilish',
        'Wi-Fi tarmoqlar xavfsizligi asoslari', 'Firewall (UFW/iptables) sozlamalari', 'Veb-ilovalar arxitekturasi va Burp Suite',
        'SQL Injection zaifligi va himoyasi', 'XSS (Cross-Site Scripting) turlari', 'CSRF va SSRF hujumlari tahlili', 'Autentifikatsiya va sessiya zaifliklari',
        'Metasploit Framework asoslari', 'Privilege Escalation tushunchasi', 'Active Directory xavfsizligi', 'SIEM va Loglarni monitoring qilish',
        'DDoS hujumlari va himoya strategiyasi', 'Zararli dasturlar (Malware) tahlili asoslari', 'Mobil ilovalar xavfsizligi', 'Bug Bounty platformalarida ishlash',
        'Pentest hisobotini professional yozish', 'Yakuniy kiber-poligon imtihoni'
      ])
    },
    {
      id: 'logistika',
      category: 'Logistika',
      icon: '🚚',
      title: 'Xalqaro Logistika va Taʼminot Zanjiri Boshqaruvi',
      shortDesc: "Yuk tashish, ombor boshqaruvi, bojxona rasmiylashtiruvi va xalqaro dispecherlik.",
      fullDesc: "O'zbekiston va xalqaro bozorda talab yuqori bo'lgan logistika sohasi: Incoterms 2020 qoidalari, avto/havo/temiryo'l tashuvlari, ombor logistikasi (WMS) va AQSh/Yevropa dispecherligi.",
      objectives: [
        "Xalqaro yuk tashish jarayonlarini to'liq tashkil etish",
        "Incoterms 2020 va bojxona hujjatlari bilan ishlash",
        "Transport xarajatlarini optimallashtirish",
        "Ombor zaxiralarini va ta'minot zanjirini boshqarish"
      ],
      skills: ['Supply Chain', 'Incoterms 2020', 'Dispecherlik', 'Ombor (WMS)', 'Bojxona hujjatlari', 'Marshrutlash'],
      instructor: { name: 'Nilufar Saidova', role: 'International Logistics Manager' },
      price: COURSE_PRICES.logistika,
      durationHours: 32,
      durationLabel: '32 soat',
      level: "Boshlang'ich",
      popularity: 85,
      createdAt: '2026-11-05',
      image: 'https://images.unsplash.com/photo-1726866492047-7f9516558c6e?auto=format&fit=crop&w=1000&q=80',
      lessons: buildThirtyLessons('logistika', 'sANREcJ8Mhs', [
        'Logistika va taʼminot zanjiri asoslari', 'Logistika turlari: transport, ombor, xarid', 'Global taʼminot zanjiri ishtirokchilari',
        'Incoterms 2020 qoidalari (EXW, FOB, CIF, DDP)', 'Yuk turlari va qadoqlash standartlari', 'Avtomobil transportida yuk tashish',
        'Temiryoʻl va dengiz konteyner tashuvlari', 'Aviatashuvlar va tezkor yetkazib berish', 'Asosiy transport hujjatlari (CMR, Bill of Lading)', '1-modul amaliyoti: Yuk marshruti tuzish'
      ], [
        'Xalqaro bojxona tartib-taomillari', 'TN VED kodlari va boj toʻlovlari hisobi', 'Ombor logistikasi va zonalash (WMS)',
        'Zaxiralarni boshqarish (ABC/XYZ tahlil)', 'Xarid logistikasi va yetkazib beruvchilar', 'AQSh va Yevropa yuk dispecherligi asoslari',
        'Load Board platformalari bilan ishlash', 'Brokerlar bilan muzokara olib borish', 'Yuk sugʻurtasi va risklarni boshqarish', 'Sovuq zanjir (Cold Chain) logistikasi',
        'E-tijorat va oxirgi mil (Last Mile) yetkazish', 'TMS va ERP tizimlari bilan tanishuv', 'Transport tannarxi va foyda kalkulyatsiyasi', 'KPI koʻrsatkichlari va samaradorlik',
        'Shartnomalar tuzish va yuridik jihatlar', 'Fors-major holatlarida harakatlanish', 'Yashil logistika va ekologik standartlar', 'Logistika kompaniyasida karyera qurish',
        'Real eksport-import keysi tahlili', 'Yakuniy loyiha: Xalqaro yetkazib berish rejasi'
      ])
    },
    {
      id: 'ai',
      category: 'AI Engineering',
      icon: '🧠',
      title: "AI Engineering: Machine Learning, LLM va RAG Tizimlari",
      shortDesc: "Sun'iy intellekt modellari, Python, neyron tarmoqlar va zamonaviy AI agentlar yaratish.",
      fullDesc: "Kelajak kasbi — AI muhandisligini chuqur o'rganing. Python dasturlash, Machine Learning algoritmlari, Deep Learning, Transformerlar, LLM integratsiyasi va RAG tizimlarini noldan quring.",
      objectives: [
        "Python va ma'lumotlar tahlili kutubxonalarida ishlash",
        "Bashorat qiluvchi Machine Learning modellarini o'qitish",
        "LLM API va RAG (Retrieval-Augmented Generation) qurish",
        "Real bizneslar uchun AI yordamchilar yaratish"
      ],
      skills: ['Python', 'Machine Learning', 'Deep Learning', 'LLM & Prompts', 'RAG / Vector DB', 'AI Agentlar'],
      instructor: { name: 'Dilshodbek Rustamov', role: 'Senior AI / ML Engineer' },
      price: COURSE_PRICES.ai,
      durationHours: 50,
      durationLabel: '50 soat',
      level: "O'rta",
      popularity: 99,
      createdAt: '2026-11-15',
      image: 'https://images.unsplash.com/photo-1796057880433-077b42422fc5?auto=format&fit=crop&w=1000&q=80',
      lessons: buildThirtyLessons('ai', '5NgNicANyqM', [
        'AI Engineering kasbi va ekotizimi', 'Python dasturlash tilini tez takrorlash', 'NumPy bilan matritsa va vektor amallari',
        'Pandas orqali maʼlumotlarni tozalash', 'Maʼlumotlarni vizuallashtirish (Matplotlib)', 'AI uchun chiziqli algebra va ehtimollar',
        'Supervised va Unsupervised Learning farqi', 'Chiziqli regressiya modeli', 'Klassifikatsiya va qaror daraxtlari', '1-modul amaliyoti: Narx bashoratchisi'
      ], [
        'Modelni baholash metrikalari (Accuracy, F1)', 'Overfitting va Regularizatsiya usullari', 'Neyron tarmoqlar arxitekturasi',
        'Backpropagation va aktivatsiya funksiyalari', 'PyTorch / TensorFlow asoslari', 'Kompyuter koʻrishi (CNN) asoslari',
        'Tabiiy tilni qayta ishlash (NLP) va Tokenizatsiya', 'Transformerlar va Attention mexanizmi', 'Katta til modellari (LLM) bilan ishlash', 'Prompt Engineering texnikalari',
        'Embeddings va Vektor maʼlumotlar bazalari', 'RAG arxitekturasini noldan qurish', 'LangChain bilan AI zanjirlar tuzish', 'Avtonom AI Agentlar va Tool Calling',
        'Modellarni Fine-Tuning qilish asoslari', 'FastAPI orqali AI modelni API ga aylantirish', 'AI xavfsizligi va gallyutsinatsiyani kamaytirish', 'MLOps va modellarni serverga joylash',
        'Real biznes uchun AI hujjat tahlilchisi', 'Yakuniy loyiha: Korporativ AI Yordamchi'
      ])
    },
    {
      id: 'vibecoding',
      category: 'Vibe Coding',
      icon: '⚡',
      title: 'Vibe Coding: AI Yordamida Tezkor Dastur va MVP Yaratish',
      shortDesc: "Cursor, Windsurf va zamonaviy AI vositalari yordamida g'oyalarni soatlar ichida mahsulotga aylantiring.",
      fullDesc: "Vibe Coding — bu dasturlashning eng yangi davri! AI kod muharrirlari (Cursor, Windsurf), kontekst boshqaruvi, tizimli promptlar va xatolarni AI bilan tuzatish orqali tez va sifatli veb-ilova hamda startap MVP lar yarating.",
      objectives: [
        "Cursor va Windsurf AI muharrirlarini professional sozlash",
        "Aniq arxitektura va texnik topshiriq (Spec) yozish",
        "AI yordamida frontend, backend va dizaynni birlashtirish",
        "Kodni tekshirish, xavfsizlikni saqlash va tez deploy qilish"
      ],
      skills: ['Cursor AI', 'Windsurf', 'Prompt Architecture', 'MVP Prototyping', 'MCP Serverlar', 'Tezkor Deploy'],
      instructor: { name: 'Madinaxon Karimova', role: 'AI Product Builder' },
      price: COURSE_PRICES.vibecoding,
      durationHours: 28,
      durationLabel: '28 soat',
      level: "Boshlang'ich",
      popularity: 94,
      createdAt: '2026-11-22',
      image: 'https://images.unsplash.com/photo-1787647562528-c591a0011510?auto=format&fit=crop&w=1000&q=80',
      lessons: buildThirtyLessons('vibecoding', '8AWEPx5cHWQ', [
        'Vibe Coding nima va nima uchun muhim?', 'Cursor va Windsurf muharrirlarini oʻrnatish', 'Toʻgʻri LLM modelini tanlash (Claude, GPT, Gemini)',
        'Loyiha rejasini (PRD) AI bilan yozish', 'Samarali kontekst va @fayl havolalari', 'Birinchi Landing Page ni 20 daqiqada yaratish',
        'UI/UX dizaynni skrinshotdan kodga oʻtkazish', 'Komponentlarni bosqichma-bosqich yaxshilash', 'AI yozgan kodni oʻqish va tushunish', '1-modul amaliyoti: Shaxsiy Portfolio sayti'
      ], [
        'Cursor Rules (.cursorrules) yozish sirlari', 'Murakkab state va maʼlumotlar oqimini boshqarish', 'AI bilan xatolarni (Debugging) tez topish',
        'Git versiyalar nazorati va xavfsiz qaytish', 'MCP (Model Context Protocol) vositalarini ulash', 'Supabase / Firebase bilan tezkor backend',
        'Autentifikatsiya va maʼlumotlar bazasini yaratish', 'Toʻlov va forma integratsiyalari', 'Kodni refaktoring qilish va tozalash', 'Xavfsizlik tekshiruvi (API kalitlarni himoyalash)',
        'Responsive dizaynni AI bilan sayqallash', 'SEO va tezkorlikni optimallashtirish', 'SaaS dashboard prototipini yaratish', 'Chrome kengaytmasini (Extension) yasash',
        'Telegram Mini App yaratish', 'Avtomatlashtirilgan testlarni AI ga yozdirish', 'Loyihani Vercel / Cloudflare ga joylash', 'Real mijoz buyurtmasini bajarish jarayoni',
        'Vibe Coding orqali startap MVP chiqarish', 'Yakuniy loyiha: Toʻliq ishlaydigan AI SaaS'
      ])
    },
    {
      id: 'robototexnika',
      category: 'Robototexnika',
      icon: '🤖',
      title: 'Robototexnika va IoT Muhandisligi (Arduino & Sensorlar)',
      shortDesc: "Elektronika, mikrokontrollerlar, sensorlar va aqlli robotlarni dasturlash.",
      fullDesc: "Haqiqiy qurilmalar yarating! Elektronika asoslari, Ohm qonuni, Arduino platformasi, C++ dasturlash, motorlar, sensorlar va simsiz IoT tizimlarini amaliy tarzda o'rganing.",
      objectives: [
        "Elektr sxemalarni o'qish va breadboardda yig'ish",
        "Arduino mikrokontrollerini C++ tilida dasturlash",
        "Harorat, masofa va harakat sensorlari bilan ishlash",
        "Avtonom harakatlanuvchi aqlli robot yasash"
      ],
      skills: ['Arduino C++', 'Elektronika', 'Sensorlar', 'PWM & Motorlar', 'IoT (ESP32)', '3D Prototiplash'],
      instructor: { name: 'Azizjon Mahmudov', role: 'Robotics & Embedded Engineer' },
      price: COURSE_PRICES.robototexnika,
      durationHours: 40,
      durationLabel: '40 soat',
      level: "Boshlang'ich",
      popularity: 88,
      createdAt: '2026-11-28',
      image: 'https://plus.unsplash.com/premium_photo-1742926581344-8b3997fe9811?auto=format&fit=crop&w=1000&q=80',
      lessons: buildThirtyLessons('robototexnika', 'DPqiIzK97K0', [
        'Robototexnikaga kirish va xavfsizlik', 'Elektr toki, kuchlanish va qarshilik', 'Ohm qonuni va rezistorlar hisobi',
        'Breadboard (maket platasi) bilan ishlash', 'Arduino Uno tuzilishi va pinlari', 'Arduino IDE va Tinkercad simulyatori',
        'Birinchi dastur: LED miltillatish', 'Raqamli kirish va chiqish (Button & LED)', 'Svetofor tizimi loyihasi', '1-modul amaliyoti: Aqlli yoritish sxemasi'
      ], [
        'C++ asoslari: oʻzgaruvchilar va sikllar', 'Analog signallar va Potensiometr', 'PWM (Pulse Width Modulation) texnologiyasi',
        'Fotoresistor va yorugʻlik sensori', 'DHT11 harorat va namlik sensori', 'Ultratovushli masofa oʻlchagich (HC-SR04)',
        'Servo motorlarni aniq boshqarish', 'DC motorlar va L298N drayveri', 'LCD va OLED displeylarga maʼlumot chiqarish', 'Buzzer va tovushli ogohlantirish tizimi',
        'Bluetooth (HC-05) orqali telefon bilan boshqarish', 'ESP32 va Wi-Fi IoT asoslari', 'Bulutga sensor maʼlumotlarini yuborish', 'Toʻsiqlardan qochuvchi robot yigʻish',
        'Chiziq boʻylab yuruvchi (Line Follower) robot', 'PID boshqaruv tizimi asoslari', 'Quvvat manbalari va batareyalar tanlash', '3D modellashtirish va korpus tayyorlash',
        'Xatolarni multimetr bilan tekshirish', 'Yakuniy loyiha: Avtonom Aqlli Robot'
      ])
    },
    {
      id: 'fullstack',
      category: 'Fullstack Development',
      icon: '🚀',
      title: 'Fullstack Development: MERN Stack (Noldan Seniorgacha)',
      shortDesc: "Frontend, Backend, Ma'lumotlar bazasi va Cloud Deploy — barchasi bitta mukammal kursda.",
      fullDesc: "To'liq siklli dasturchi (Fullstack Developer) bo'lish uchun eng mukammal dastur. React, Node.js, Express, MongoDB, autentifikatsiya, to'lov tizimlari va real SaaS platformalarni noldan deploygacha yaratasiz.",
      objectives: [
        "Frontend va Backend ni yagona arxitekturada birlashtirish",
        "Murakkab State Management va REST/GraphQL API qurish",
        "To'liq autentifikatsiya, savatcha va admin panel yasash",
        "Loyihani bulutli serverlarda ishga tushirish"
      ],
      skills: ['React.js', 'Node.js & Express', 'MongoDB', 'Redux / Context', 'JWT Security', 'Cloud Deploy'],
      instructor: { name: 'Sardorbek Alimov & Otabek Tursunov', role: 'Senior Fullstack Leads' },
      price: COURSE_PRICES.fullstack,
      durationHours: 56,
      durationLabel: '56 soat',
      level: 'Professional',
      popularity: 97,
      createdAt: '2026-12-02',
      image: 'https://images.unsplash.com/photo-1757165792338-b4e8a88ae1c7?auto=format&fit=crop&w=1000&q=80',
      lessons: buildThirtyLessons('fullstack', 'pgw2KPfgK1E', [
        'Fullstack arxitektura va tizim dizayni', 'Loyiha muhitini sozlash va Monorepo', 'React komponentlari va JSX asoslari',
        'Props, State va Hooklar (useState, useEffect)', 'React Router bilan koʻp sahifali ilova', 'Tailwind / Zamonaviy CSS arxitekturasi',
        'Formalar va mijoz tomoni validatsiyasi', 'Global State Management asoslari', 'Backend bilan bogʻlanish (Axios/Fetch)', '1-modul amaliyoti: Fullstack UI prototipi'
      ], [
        'Node.js va Express serverini koʻtarish', 'MongoDB sxemalari va Mongoose modellari', 'REST API endpointlarini loyihalash',
        'Foydalanuvchi roʻyxatdan oʻtishi va Login', 'JWT Access va Refresh Tokenlar', 'Himoyalangan sahifalar (Private Routes)',
        'Admin boshqaruv paneli arxitekturasi', 'Mahsulot va kurslar CRUD tizimi', 'Savatcha va buyurtmalar mantiqi', 'Toʻlov soʻrovlari va tasdiqlash oqimi',
        'Fayl va rasmlarni bulutga yuklash', 'Real-time bildirishnomalar (WebSocket)', 'Keshlash va API unumdorligi', 'Xavfsizlik auditi (Helmet, Rate Limit)',
        'Frontend va Backend testlash', 'CI/CD jarayonlarini sozlash', 'Docker Compose bilan loyihani yigʻish', 'Production serverga deploy qilish',
        'Monitoring va xatolarni kuzatish', 'Yakuniy Diplom Loyihasi: Toʻliq SaaS Platforma'
      ])
    }
  ];

  // Sample Demo Users, Payments, Reviews, FAQ, Settings
  const DEFAULT_USERS = [
    { id: 'USR-101', firstName: 'Azizbek', lastName: 'Karimov', email: 'aziz@eduverse.uz', phone: '+998901234567', password: '123456', regDate: '2026-11-10', status: 'Faol' },
    { id: 'USR-102', firstName: 'Dilnoza', lastName: 'Abdullayeva', email: 'dilnoza@mail.uz', phone: '+998935554433', password: '123456', regDate: '2026-11-18', status: 'Faol' },
    { id: 'USR-103', firstName: 'Javohir', lastName: 'Qodirov', email: 'javohir@mail.uz', phone: '+998977778899', password: '123456', regDate: '2026-12-01', status: 'Faol' }
  ];

  const DEFAULT_PAYMENTS = [
    {
      id: 'PAY-9001',
      userId: 'USR-101',
      studentName: 'Azizbek Karimov',
      phone: '+998901234567',
      email: 'aziz@eduverse.uz',
      courseId: 'frontend',
      courseName: 'Frontend Development: HTML5, CSS3, JavaScript & React',
      price: COURSE_PRICES.frontend,
      reference: 'CHK-884120 (Demo)',
      receiptName: 'chek_demo.jpg',
      date: '2026-12-05',
      status: 'APPROVED',
      rejectionReason: ''
    },
    {
      id: 'PAY-9002',
      userId: 'USR-102',
      studentName: 'Dilnoza Abdullayeva',
      phone: '+998935554433',
      email: 'dilnoza@mail.uz',
      courseId: 'ai',
      courseName: 'AI Engineering: Machine Learning, LLM va RAG Tizimlari',
      price: COURSE_PRICES.ai,
      reference: 'CHK-552190 (Demo)',
      receiptName: 'tolov_skrinshot.png',
      date: '2026-12-07',
      status: 'PENDING',
      rejectionReason: ''
    }
  ];

  const DEFAULT_REVIEWS = [
    { id: 'REV-1', userId: 'USR-101', studentName: 'Azizbek Karimov', avatar: 'AK', courseId: 'frontend', courseName: 'Frontend Development', rating: 5, comment: "Namuna fikr (Demo): 30 ta dars juda tizimli tuzilgan. Ayniqsa 2-moduldagi real loyihalar portfoliom uchun zo'r bo'ldi!", date: '2026-12-06' },
    { id: 'REV-2', userId: 'USR-102', studentName: 'Dilnoza Abdullayeva', avatar: 'DA', courseId: 'smm', courseName: 'SMM & Digital Marketing', rating: 5, comment: "Namuna fikr (Demo): Target reklama va kontent reja darslari juda tushunarli tilda bayon qilingan.", date: '2026-12-04' },
    { id: 'REV-3', userId: 'USR-103', studentName: 'Javohir Qodirov', avatar: 'JQ', courseId: 'ai', courseName: 'AI Engineering', rating: 4, comment: "Namuna fikr (Demo): RAG va Python bo'limlari zamonaviy talablarga to'liq javob beradi.", date: '2026-12-02' }
  ];

  const FAQ_DATA = [
    { q: "Kursni sotib olgandan so'ng darslar qancha vaqtda ochiladi?", a: "To'lov chekini yuborganingizdan so'ng administrator to'lovni tekshiradi va tasdiqlaydi. Tasdiqlangan zahoti barcha 30 ta dars avtomatik ochiladi." },
    { q: "Har bir kursda nechta dars mavjud?", a: "Har bir yo'nalish 2 ta moduldan iborat: 1-modulda 10 ta asosiy dars, 2-modulda esa 20 ta chuqurlashtirilgan amaliy dars — jami 30 ta dars." },
    { q: "Telegram xabarnoma va to'lovlar qanday ishlaydi?", a: "Ushbu versiya frontend-only demo hisoblanadi. Real loyihada to'lov so'rovi himoyalangan backend API (/api/payment-requests) orqali Telegram botga yuboriladi." },
    { q: "Kursni telefon orqali ham o'qish mumkinmi?", a: "Ha, EDUVERSE barcha zamonaviy kompyuterlar, planshetlar, Android va iPhone smartfonlariga to'liq moslashtirilgan." }
  ];

  // Application State
  const state = {
    courses: [],
    users: [],
    payments: [],
    reviews: [],
    currentUser: null,
    cart: [],
    favorites: [],
    compareList: [],
    completedLessons: {}, // { userId: { courseId: [lessonId, ...] } }
    activeView: 'home',   // 'home' | 'courseDetail' | 'userDashboard' | 'admin' | '404'
    activeCourseId: null,
    activeLessonIndex: 0,
    adminTab: 'overview',
    theme: 'dark',
    paymentSettings: {
      cardNumber: '8600 0000 0000 1234 (Demo Karta)',
      cardHolder: 'EDUVERSE ACADEMY MCHJ',
      instructions: "Yuqoridagi karta raqamiga kurs summasini o'tkazing va tranzaksiya raqami yoki chekni kiriting."
    },
    filters: {
      category: 'all',
      search: '',
      level: 'all',
      price: 'all',
      duration: 'all',
      sort: 'popular'
    }
  };

  // Storage Helpers
  function loadState() {
    try {
      const raw = localStorage.getItem('eduverse_platform_v2');
      if (raw) {
        const p = JSON.parse(raw);
        state.courses = Array.isArray(p.courses) && p.courses.length ? p.courses : JSON.parse(JSON.stringify(DEFAULT_COURSES));
        state.users = Array.isArray(p.users) && p.users.length ? p.users : JSON.parse(JSON.stringify(DEFAULT_USERS));
        state.payments = Array.isArray(p.payments) ? p.payments : JSON.parse(JSON.stringify(DEFAULT_PAYMENTS));
        state.reviews = Array.isArray(p.reviews) ? p.reviews : JSON.parse(JSON.stringify(DEFAULT_REVIEWS));
        state.currentUser = p.currentUser || null;
        state.cart = Array.isArray(p.cart) ? p.cart : [];
        state.favorites = Array.isArray(p.favorites) ? p.favorites : [];
        state.compareList = Array.isArray(p.compareList) ? p.compareList : [];
        state.completedLessons = p.completedLessons || {};
        state.theme = p.theme || 'dark';
        if (p.paymentSettings) state.paymentSettings = p.paymentSettings;
        return;
      }
    } catch (_) {}
    state.courses = JSON.parse(JSON.stringify(DEFAULT_COURSES));
    state.users = JSON.parse(JSON.stringify(DEFAULT_USERS));
    state.payments = JSON.parse(JSON.stringify(DEFAULT_PAYMENTS));
    state.reviews = JSON.parse(JSON.stringify(DEFAULT_REVIEWS));
  }

  function saveState() {
    try {
      localStorage.setItem('eduverse_platform_v2', JSON.stringify({
        courses: state.courses,
        users: state.users,
        payments: state.payments,
        reviews: state.reviews,
        currentUser: state.currentUser,
        cart: state.cart,
        favorites: state.favorites,
        compareList: state.compareList,
        completedLessons: state.completedLessons,
        theme: state.theme,
        paymentSettings: state.paymentSettings
      }));
    } catch (_) {}
  }

  function formatSum(n) {
    return Number(n || 0).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + " so'm";
  }

  function showToast(msg) {
    const c = document.getElementById('toastContainer');
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    c.appendChild(t);
    setTimeout(() => t.remove(), 3500);
  }

  // Access Control Helper
  function getCourseAccessStatus(courseId) {
    if (!state.currentUser) return 'UNAUTHENTICATED';
    const userPayments = state.payments.filter(p => p.userId === state.currentUser.id && p.courseId === courseId);
    if (userPayments.some(p => p.status === 'APPROVED')) return 'APPROVED';
    if (userPayments.some(p => p.status === 'PENDING')) return 'PENDING';
    if (userPayments.some(p => p.status === 'REJECTED')) return 'REJECTED';
    return 'NOT_PURCHASED';
  }

  // View Router
  function switchView(viewName, courseId = null) {
    state.activeView = viewName;
    if (courseId) {
      state.activeCourseId = courseId;
      state.activeLessonIndex = 0;
    }

    document.getElementById('mainView').classList.toggle('hidden', viewName !== 'home');
    document.getElementById('courseDetailView').classList.toggle('hidden', viewName !== 'courseDetail');
    document.getElementById('userDashboardView').classList.toggle('hidden', viewName !== 'userDashboard');
    document.getElementById('adminDashboardView').classList.toggle('hidden', viewName !== 'admin');
    document.getElementById('notFoundView').classList.toggle('hidden', viewName !== '404');
    document.getElementById('mainFooter').classList.toggle('hidden', viewName === 'admin');

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (viewName === 'courseDetail') renderCourseDetailView();
    if (viewName === 'userDashboard') renderUserDashboard();
    if (viewName === 'admin') renderAdminDashboard();
  }

  // Theme Toggle
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', state.theme);
    document.getElementById('themeIcon').textContent = state.theme === 'dark' ? '☀️' : '🌙';
  }

  // Render Categories & Filter Pills
  function renderCategories() {
    const grid = document.getElementById('categoriesGrid');
    grid.innerHTML = state.courses.map(c => `
      <div class="category-card glass-card" data-open-course="${c.id}">
        <div class="category-icon">${c.icon}</div>
        <h3>${c.category}</h3>
        <p>2 ta modul • ${c.lessons.length} ta dars • ${c.durationLabel}</p>
      </div>
    `).join('');

    const pills = document.getElementById('categoryFilterPills');
    pills.innerHTML = `<button type="button" class="filter-pill ${state.filters.category === 'all' ? 'active' : ''}" data-cat="all">Barcha yo'nalishlar</button>` +
      state.courses.map(c => `<button type="button" class="filter-pill ${state.filters.category === c.category ? 'active' : ''}" data-cat="${c.category}">${c.icon} ${c.category}</button>`).join('');
  }

  // Filter & Sort Courses
  function getFilteredCourses() {
    const f = state.filters;
    let list = state.courses.filter(c => {
      if (f.category !== 'all' && c.category !== f.category) return false;
      if (f.level !== 'all' && c.level !== f.level) return false;
      if (f.price === 'under800' && c.price > 800000) return false;
      if (f.price === '800to1200' && (c.price < 800000 || c.price > 1200000)) return false;
      if (f.price === 'above1200' && c.price <= 1200000) return false;
      if (f.duration === 'short' && c.durationHours > 35) return false;
      if (f.duration === 'medium' && (c.durationHours < 35 || c.durationHours > 45)) return false;
      if (f.duration === 'long' && c.durationHours <= 45) return false;

      const q = f.search.trim().toLowerCase();
      if (q) {
        const hay = `${c.title} ${c.category} ${c.instructor.name} ${c.shortDesc} ${c.skills.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (f.sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (f.sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (f.sort === 'newest') list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    else list.sort((a, b) => b.popularity - a.popularity);

    return list;
  }

  function renderCourses() {
    const grid = document.getElementById('coursesGrid');
    const empty = document.getElementById('emptyCoursesState');
    const list = getFilteredCourses();

    if (!list.length) {
      grid.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }

    empty.classList.add('hidden');
    grid.innerHTML = list.map(c => {
      const isFav = state.favorites.includes(c.id);
      const isComp = state.compareList.includes(c.id);
      const access = getCourseAccessStatus(c.id);
      return `
        <article class="course-card glass-card">
          <div class="course-thumb">
            <img src="${c.image}" alt="${c.title}" loading="lazy" onerror="this.src='https://images.unsplash.com/photo-1509966756634-9c23dd6e6815?auto=format&fit=crop&w=1000&q=80'" />
            <span class="course-badge">${c.category}</span>
            <div class="course-card-tools">
              <button type="button" class="mini-tool-btn ${isComp ? 'compare-active' : ''}" data-compare="${c.id}" title="Solishtirish">⇄</button>
              <button type="button" class="mini-tool-btn ${isFav ? 'active' : ''}" data-fav="${c.id}" title="Sevimlilar">${isFav ? '♥' : '♡'}</button>
            </div>
          </div>
          <div class="course-body">
            <div class="course-meta-top">
              <span>${c.level}</span>
              <span>${access === 'APPROVED' ? '✅ Ochiq' : '🔒 Pullik'}</span>
            </div>
            <h3 class="course-title">${c.title}</h3>
            <p class="course-desc-short">${c.shortDesc}</p>
            <p class="course-mentor">Ustoz: ${c.instructor.name}</p>
            <div class="course-stats-row">
              <span>📚 ${c.lessons.length} ta dars</span>
              <span>⏱ ${c.durationLabel}</span>
            </div>
            <div class="course-footer">
              <div class="course-price"><strong>${formatSum(c.price)}</strong></div>
              <div class="course-actions">
                <button type="button" class="btn btn-glass btn-sm" data-open-course="${c.id}">Kursni ko'rish</button>
                <button type="button" class="btn btn-primary btn-sm" data-buy-course="${c.id}">
                  ${access === 'APPROVED' ? "Darslar" : "Sotib olish"}
                </button>
              </div>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  // Dedicated Course Page & Video Learning Interface
  function renderCourseDetailView() {
    const course = state.courses.find(c => c.id === state.activeCourseId);
    if (!course) { switchView('404'); return; }

    const access = getCourseAccessStatus(course.id);
    const isUnlocked = access === 'APPROVED';
    const userDone = (state.currentUser && state.completedLessons[state.currentUser.id]?.[course.id]) || [];
    const progressPct = Math.round((userDone.length / course.lessons.length) * 100);
    const currentLesson = course.lessons[state.activeLessonIndex] || course.lessons[0];
    const embedUrl = decodeProtectedVideo(currentLesson.videoToken, isUnlocked);

    const m1 = course.lessons.filter(l => l.module === 1);
    const m2 = course.lessons.filter(l => l.module === 2);
    const courseReviews = state.reviews.filter(r => r.courseId === course.id);

    const container = document.getElementById('courseDetailContainer');
    container.innerHTML = `
      <div class="detail-top-bar">
        <button type="button" id="backToCatalogBtn" class="btn btn-glass btn-sm">← Barcha kurslarga qaytish</button>
        <div style="display:flex; gap:10px; align-items:center;">
          <button type="button" class="btn btn-glass btn-sm" data-add-cart="${course.id}">🛒 Savatga qo'shish</button>
          ${!isUnlocked ? `<button type="button" class="btn btn-primary btn-sm" data-buy-course="${course.id}">Kursni sotib olish (${formatSum(course.price)})</button>` : `<span class="status-pill status-approved">Kurs tasdiqlangan ✓</span>`}
        </div>
      </div>

      <div class="detail-banner glass-card">
        <div>
          <span class="section-tag">${course.category} • ${course.level}</span>
          <h1 style="font-size: clamp(1.6rem, 3vw, 2.2rem); margin-bottom: 12px;">${course.title}</h1>
          <p style="color: var(--text-secondary); margin-bottom: 16px;">${course.fullDesc}</p>
          <div style="display:flex; flex-wrap:wrap; gap:16px; font-size:0.9rem; margin-bottom:16px;">
            <span>👨‍🏫 <strong>${course.instructor.name}</strong> (${course.instructor.role})</span>
            <span>⏱ <strong>${course.durationLabel}</strong></span>
            <span>📚 <strong>${course.lessons.length} ta dars</strong> (2 modul)</span>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:8px;">
            ${course.skills.map(s => `<span class="filter-pill">${s}</span>`).join('')}
          </div>
        </div>
        <img src="${course.image}" alt="${course.title}" />
      </div>

      <div class="detail-lists">
        <div class="detail-box glass-card">
          <h3>O'quv maqsadlari</h3>
          <ul>${course.objectives.map(o => `<li>✅ ${o}</li>`).join('')}</ul>
        </div>
        <div class="detail-box glass-card">
          <h3>O'zlashtirish natijasi</h3>
          <p style="font-size:0.9rem; color:var(--text-secondary); margin-bottom:10px;">
            Sizning joriy progressingiz: <strong class="cyan-text">${progressPct}%</strong> (${userDone.length} / ${course.lessons.length} dars)
          </p>
          <div class="progress-track" style="margin-bottom:16px;"><div class="progress-fill" style="width:${progressPct}%"></div></div>
          <p style="font-size:0.84rem; color:var(--text-muted);">
            Holat: ${
              access === 'APPROVED' ? 'Barcha 30 ta dars ochiq.' :
              access === 'PENDING' ? "To'lovingiz tekshirilmoqda. Administrator tasdiqlashini kuting." :
              access === 'REJECTED' ? "Oldingi to'lov rad etilgan. Qayta to'lov so'rovi yuborishingiz mumkin." :
              "Darslar qulflangan. Tomosha qilish uchun kursni sotib oling."
            }
          </p>
        </div>
      </div>

      <h2 style="margin-bottom: 16px;">Video darslar tizimi (1-modul: 10 dars | 2-modul: 20 dars)</h2>
      <div class="learning-workspace">
        <div class="video-stage glass-card">
          <div class="video-frame-wrap">
            ${
              isUnlocked && embedUrl
                ? `<iframe src="${embedUrl}" title="${currentLesson.title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`
                : `<div class="video-locked-overlay">
                    <div class="lock-icon">🔒</div>
                    <h3>Ushbu darslarni ko'rish uchun kursni sotib oling.</h3>
                    <p style="font-size:0.88rem; color:#cbd5e1; max-width:420px;">
                      ${access === 'PENDING' ? "To'lovingiz tekshirilmoqda. Administrator tasdiqlashini kuting." : "To'lov administrator tomonidan tasdiqlangandan so'ng barcha 30 ta dars ochiladi."}
                    </p>
                    <button type="button" class="btn btn-primary btn-sm" data-buy-course="${course.id}">Kursni sotib olish</button>
                  </div>`
            }
          </div>

          <div class="video-controls-bar">
            <button type="button" id="prevLessonBtn" class="btn btn-glass btn-sm" ${state.activeLessonIndex === 0 ? 'disabled' : ''}>← Oldingi dars</button>
            ${
              isUnlocked
                ? `<label style="display:flex; align-items:center; gap:8px; cursor:pointer; font-size:0.88rem;">
                    <input type="checkbox" id="toggleLessonDone" ${userDone.includes(currentLesson.id) ? 'checked' : ''} />
                    <span>Darsni tugallangan deb belgilash</span>
                  </label>`
                : `<span style="font-size:0.84rem; color:var(--warning);">🔒 Dars qulflangan</span>`
            }
            <button type="button" id="nextLessonBtn" class="btn btn-glass btn-sm" ${state.activeLessonIndex >= course.lessons.length - 1 ? 'disabled' : ''}>Keyingi dars →</button>
          </div>

          <h3>${currentLesson.title}</h3>
          <p style="font-size:0.9rem; color:var(--text-secondary); margin-top:6px;">${currentLesson.description} (${currentLesson.duration})</p>
        </div>

        <aside class="lesson-sidebar glass-card">
          <div class="module-accordion open">
            <button type="button" class="module-header">
              <span>1-MODUL (10 ta dars)</span><span>▾</span>
            </button>
            <div class="module-lessons">
              ${m1.map((l, i) => `
                <div class="lesson-row ${state.activeLessonIndex === i ? 'active' : ''}" data-select-lesson="${i}">
                  <span>${isUnlocked ? (userDone.includes(l.id) ? '✅' : '▶️') : '🔒'} ${l.title}</span>
                  <small>${l.duration}</small>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="module-accordion open">
            <button type="button" class="module-header">
              <span>2-MODUL (20 ta dars)</span><span>▾</span>
            </button>
            <div class="module-lessons">
              ${m2.map((l, i) => {
                const idx = i + 10;
                return `
                  <div class="lesson-row ${state.activeLessonIndex === idx ? 'active' : ''}" data-select-lesson="${idx}">
                    <span>${isUnlocked ? (userDone.includes(l.id) ? '✅' : '▶️') : '🔒'} ${l.title}</span>
                    <small>${l.duration}</small>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </aside>
      </div>

      <div class="glass-card" style="padding: 22px;">
        <h3 style="margin-bottom: 14px;">Kurs bo'yicha o'quvchilar fikri (${courseReviews.length})</h3>
        ${courseReviews.length ? courseReviews.map(r => `
          <div style="padding:12px 0; border-bottom:1px solid var(--glass-border);">
            <strong>${r.studentName}</strong> • <span style="color:#fbbf24;">${'★'.repeat(r.rating)}</span> <small style="color:var(--text-muted);">(${r.date})</small>
            <p style="font-size:0.9rem; color:var(--text-secondary); margin-top:4px;">${r.comment}</p>
          </div>
        `).join('') : `<p style="color:var(--text-muted); font-size:0.9rem;">Hozircha bu kurs bo'yicha fikrlar yo'q.</p>`}
      </div>
    `;

    document.getElementById('backToCatalogBtn').addEventListener('click', () => switchView('home'));
    container.querySelectorAll('.module-header').forEach(btn => {
      btn.addEventListener('click', () => btn.parentElement.classList.toggle('open'));
    });
    container.querySelectorAll('[data-select-lesson]').forEach(row => {
      row.addEventListener('click', () => {
        state.activeLessonIndex = Number(row.dataset.selectLesson);
        renderCourseDetailView();
      });
    });

    const prevBtn = document.getElementById('prevLessonBtn');
    const nextBtn = document.getElementById('nextLessonBtn');
    if (prevBtn) prevBtn.addEventListener('click', () => {
      if (state.activeLessonIndex > 0) { state.activeLessonIndex--; renderCourseDetailView(); }
    });
    if (nextBtn) nextBtn.addEventListener('click', () => {
      if (state.activeLessonIndex < course.lessons.length - 1) { state.activeLessonIndex++; renderCourseDetailView(); }
    });

    const doneCb = document.getElementById('toggleLessonDone');
    if (doneCb && state.currentUser) {
      doneCb.addEventListener('change', () => {
        const uid = state.currentUser.id;
        if (!state.completedLessons[uid]) state.completedLessons[uid] = {};
        if (!state.completedLessons[uid][course.id]) state.completedLessons[uid][course.id] = [];
        const arr = state.completedLessons[uid][course.id];
        if (doneCb.checked && !arr.includes(currentLesson.id)) arr.push(currentLesson.id);
        else if (!doneCb.checked) state.completedLessons[uid][course.id] = arr.filter(x => x !== currentLesson.id);
        saveState();
        renderCourseDetailView();
      });
    }
  }

  // Course Purchase Flow (Steps 1-5)
  function startPurchaseFlow(courseId) {
    // STEP 1: Check login
    if (!state.currentUser) {
      showToast("Kursni sotib olish uchun avval tizimga kiring yoki ro'yxatdan o'ting.");
      openModal('authModal');
      return;
    }

    const course = state.courses.find(c => c.id === courseId);
    if (!course) return;

    const access = getCourseAccessStatus(courseId);
    if (access === 'APPROVED') {
      switchView('courseDetail', courseId);
      return;
    }

    // STEP 2 & 3: Show Payment Information & Receipt Submission
    const body = document.getElementById('paymentModalBody');
    body.innerHTML = `
      <span class="section-tag">To'lov rasmiylashtirish (DEMO)</span>
      <h2 style="margin-bottom: 12px;">${course.title}</h2>
      <div class="glass-card" style="padding:16px; margin-bottom:16px; background:var(--bg-input);">
        <p><strong>Kurs narxi:</strong> <span class="cyan-text">${formatSum(course.price)}</span></p>
        <p><strong>O'quvchi:</strong> ${state.currentUser.firstName} ${state.currentUser.lastName}</p>
        <p><strong>Telefon:</strong> ${state.currentUser.phone} | <strong>Email:</strong> ${state.currentUser.email}</p>
      </div>

      <div class="glass-card" style="padding:16px; margin-bottom:16px; border-color:var(--cyan-bright);">
        <h4 style="margin-bottom:6px;">Administrator to'lov rekvizitlari:</h4>
        <p style="font-size:0.9rem;"><strong>Karta raqami:</strong> ${state.paymentSettings.cardNumber}</p>
        <p style="font-size:0.9rem;"><strong>Qabul qiluvchi:</strong> ${state.paymentSettings.cardHolder}</p>
        <p style="font-size:0.84rem; color:var(--text-secondary); margin-top:6px;">${state.paymentSettings.instructions}</p>
      </div>

      <form id="paymentRequestForm">
        <div class="form-group">
          <label for="payReference">Tranzaksiya raqami yoki izoh</label>
          <input type="text" id="payReference" required placeholder="Masalan: Click ID #448912 yoki karta oxirgi 4 raqami" />
        </div>
        <div class="form-group">
          <label for="payReceiptFile">To'lov chekini yuklash (ixtiyoriy rasm/PDF)</label>
          <input type="file" id="payReceiptFile" accept="image/*,.pdf" />
        </div>
        <p style="font-size:0.8rem; color:var(--warning); margin-bottom:12px;">
          ⚠️ Eslatma: Real to'lov tizimi ulanmagan. So'rov administrator paneliga yuboriladi va tasdiqlangandan so'ng kurs ochiladi.
        </p>
        <button type="submit" class="btn btn-primary btn-block">To'lov so'rovini yuborish</button>
      </form>
    `;

    document.getElementById('paymentRequestForm').addEventListener('submit', async e => {
      e.preventDefault();
      const ref = document.getElementById('payReference').value.trim();
      const fileInput = document.getElementById('payReceiptFile');
      const receiptName = fileInput.files[0] ? fileInput.files[0].name : 'Chek fayli biriktirilmadi';
      const newPay = {
        id: 'PAY-' + Math.floor(1000 + Math.random() * 9000),
        userId: state.currentUser.id,
        studentName: `${state.currentUser.firstName} ${state.currentUser.lastName}`,
        phone: state.currentUser.phone,
        email: state.currentUser.email,
        courseId: course.id,
        courseName: course.title,
        price: course.price,
        reference: ref,
        receiptName,
        date: new Date().toISOString().slice(0, 10),
        status: 'PENDING',
        rejectionReason: ''
      };

      state.payments.unshift(newPay);
      state.cart = state.cart.filter(id => id !== course.id);
      saveState();
      updateCartUI();
      updatePendingBadge();

      const serverRes = await submitPaymentRequestToBackend(newPay);
      const tgStatusHtml = serverRes.ok
        ? `<div class="telegram-demo-box" style="border-color:var(--success);">✅ Telegram botga haqiqiy xabar yuborildi!</div>`
        : `<div class="telegram-demo-box" style="border-color:var(--danger);">❌ Telegram xabari yuborilmadi: ${serverRes.error || 'Server ulanmagan'}</div>`;

      // STEP 4: Confirmation
      body.innerHTML = `
        <div style="text-align:center; padding:12px 0;">
          <div style="font-size:2.6rem; margin-bottom:8px;">⏳</div>
          <h3>To'lovingiz tekshirilmoqda. Administrator tasdiqlashini kuting.</h3>
          <p style="font-size:0.88rem; color:var(--text-secondary); margin-top:6px;">
            So'rov ID: <strong>${newPay.id}</strong>.
          </p>
        </div>
        ${tgStatusHtml}
        <div style="display:flex; gap:10px; margin-top:16px;">
          <button type="button" class="btn btn-glass btn-block" id="goDashAfterPay">Shaxsiy kabinetga o'tish</button>
          <button type="button" class="btn btn-primary btn-block" id="goAdminAfterPay">Admin panelda tasdiqlash (Demo)</button>
        </div>
      `;

      document.getElementById('goDashAfterPay').addEventListener('click', () => { closeModal('paymentModal'); switchView('userDashboard'); });
      document.getElementById('goAdminAfterPay').addEventListener('click', () => { closeModal('paymentModal'); state.adminTab = 'approvals'; switchView('admin'); });
    });

    openModal('paymentModal');
  }

  // User Dashboard
  function renderUserDashboard() {
    if (!state.currentUser) { switchView('home'); openModal('authModal'); return; }
    const u = state.currentUser;
    const myPayments = state.payments.filter(p => p.userId === u.id);
    const approvedIds = [...new Set(myPayments.filter(p => p.status === 'APPROVED').map(p => p.courseId))];
    const pendingList = myPayments.filter(p => p.status === 'PENDING');
    const userDoneMap = state.completedLessons[u.id] || {};
    const totalCompleted = Object.values(userDoneMap).reduce((s, arr) => s + arr.length, 0);

    const container = document.getElementById('userDashboardContainer');
    container.innerHTML = `
      <div class="detail-top-bar">
        <div>
          <span class="section-tag">O'quvchi kabineti (localStorage Demo)</span>
          <h1>Xush kelibsiz, ${u.firstName} ${u.lastName}!</h1>
        </div>
        <div style="display:flex; gap:10px;">
          <button type="button" id="dashBackHome" class="btn btn-glass btn-sm">← Bosh sahifa</button>
          <button type="button" id="dashLogoutBtn" class="btn btn-danger btn-sm">Chiqish</button>
        </div>
      </div>

      <div class="dash-grid-3">
        <div class="dash-kpi glass-card"><span>Ochiq kurslar</span><strong>${approvedIds.length} ta</strong></div>
        <div class="dash-kpi glass-card"><span>Kutilayotgan to'lovlar</span><strong>${pendingList.length} ta</strong></div>
        <div class="dash-kpi glass-card"><span>Tugatilgan darslar</span><strong>${totalCompleted} ta</strong></div>
      </div>

      <div class="detail-lists">
        <div class="detail-box glass-card">
          <h3>Mening kurslarim</h3>
          ${approvedIds.length ? approvedIds.map(cid => {
            const c = state.courses.find(x => x.id === cid);
            if (!c) return '';
            const done = (userDoneMap[cid] || []).length;
            const pct = Math.round((done / c.lessons.length) * 100);
            return `
              <div style="padding:12px 0; border-bottom:1px solid var(--glass-border);">
                <div style="display:flex; justify-content:space-between; margin-bottom:6px;">
                  <strong>${c.title}</strong>
                  <span class="cyan-text">${pct}%</span>
                </div>
                <div class="progress-track" style="margin-bottom:8px;"><div class="progress-fill" style="width:${pct}%"></div></div>
                <button type="button" class="btn btn-primary btn-sm" data-open-course="${c.id}">Darslarni davom ettirish</button>
              </div>
            `;
          }).join('') : `<p style="color:var(--text-muted);">Hozircha tasdiqlangan kurslaringiz yo'q.</p>`}
        </div>

        <div class="detail-box glass-card">
          <h3>Profil sozlamalari</h3>
          <form id="profileUpdateForm">
            <div class="form-row-2">
              <div class="form-group"><label>Ism</label><input type="text" id="profFirst" value="${u.firstName}" required /></div>
              <div class="form-group"><label>Familiya</label><input type="text" id="profLast" value="${u.lastName}" required /></div>
            </div>
            <div class="form-group"><label>Telefon</label><input type="tel" id="profPhone" value="${u.phone}" required /></div>
            <div class="form-group"><label>Email</label><input type="email" id="profEmail" value="${u.email}" required /></div>
            <button type="submit" class="btn btn-primary btn-sm">Ma'lumotlarni saqlash</button>
          </form>
        </div>
      </div>

      <div class="glass-card" style="padding:22px;">
        <h3 style="margin-bottom:12px;">To'lovlar tarixi va holati</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>ID</th><th>Kurs</th><th>Summa</th><th>Ma'lumot</th><th>Sana</th><th>Holat</th><th>Izoh / Amallar</th></tr></thead>
            <tbody>
              ${myPayments.length ? myPayments.map(p => `
                <tr>
                  <td>${p.id}</td>
                  <td>${p.courseName}</td>
                  <td>${formatSum(p.price)}</td>
                  <td>${p.reference}</td>
                  <td>${p.date}</td>
                  <td><span class="status-pill status-${p.status.toLowerCase()}">${p.status === 'APPROVED' ? 'Tasdiqlangan' : p.status === 'PENDING' ? 'Kutilmoqda' : 'Rad etilgan'}</span></td>
                  <td>${p.status === 'REJECTED' ? `<span style="color:var(--danger);">${p.rejectionReason || 'Sabab ko\'rsatilmagan'}</span> <button type="button" class="btn btn-primary btn-sm" data-buy-course="${p.courseId}">Qayta yuborish</button>` : '—'}</td>
                </tr>
              `).join('') : `<tr><td colspan="7">To'lov so'rovlari mavjud emas.</td></tr>`}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('dashBackHome').addEventListener('click', () => switchView('home'));
    document.getElementById('dashLogoutBtn').addEventListener('click', () => {
      state.currentUser = null;
      saveState();
      updateAuthUI();
      updateReviewEligibility();
      switchView('home');
      showToast("Tizimdan chiqdingiz.");
    });

    document.getElementById('profileUpdateForm').addEventListener('submit', e => {
      e.preventDefault();
      u.firstName = document.getElementById('profFirst').value.trim();
      u.lastName = document.getElementById('profLast').value.trim();
      u.phone = document.getElementById('profPhone').value.trim();
      u.email = document.getElementById('profEmail').value.trim();
      const idx = state.users.findIndex(x => x.id === u.id);
      if (idx !== -1) state.users[idx] = { ...state.users[idx], ...u };
      saveState();
      updateAuthUI();
      showToast("Profil ma'lumotlari yangilandi!");
    });
  }

  // Admin Dashboard (9 Sidebar Tabs)
  function renderAdminDashboard() {
    document.querySelectorAll('.admin-nav-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.adminTab === state.adminTab);
    });
    updatePendingBadge();

    const content = document.getElementById('adminContent');
    const approvedPays = state.payments.filter(p => p.status === 'APPROVED');
    const pendingPays = state.payments.filter(p => p.status === 'PENDING');
    const rejectedPays = state.payments.filter(p => p.status === 'REJECTED');
    const totalRevenue = approvedPays.reduce((s, p) => s + Number(p.price), 0);

    if (state.adminTab === 'overview' || state.adminTab === 'stats') {
      content.innerHTML = `
        <h2 style="margin-bottom:16px;">${state.adminTab === 'stats' ? 'Platforma statistikasi' : 'Boshqaruv paneli (Umumiy koʻrinish)'}</h2>
        <div class="admin-kpi-grid">
          <div class="dash-kpi glass-card"><span>Jami foydalanuvchilar</span><strong>${state.users.length}</strong></div>
          <div class="dash-kpi glass-card"><span>Jami kurslar</span><strong>${state.courses.length}</strong></div>
          <div class="dash-kpi glass-card"><span>Jami to'lov so'rovlari</span><strong>${state.payments.length}</strong></div>
          <div class="dash-kpi glass-card"><span>Tasdiqlangan tushum</span><strong>${formatSum(totalRevenue)}</strong></div>
          <div class="dash-kpi glass-card"><span>Tasdiqlangan</span><strong style="color:var(--success);">${approvedPays.length}</strong></div>
          <div class="dash-kpi glass-card"><span>Kutilmoqda</span><strong style="color:var(--warning);">${pendingPays.length}</strong></div>
          <div class="dash-kpi glass-card"><span>Rad etilgan</span><strong style="color:var(--danger);">${rejectedPays.length}</strong></div>
          <div class="dash-kpi glass-card"><span>O'quvchilar fikri</span><strong>${state.reviews.length}</strong></div>
        </div>
        <div class="glass-card" style="padding:20px;">
          <h3 style="margin-bottom:10px;">Backend API &amp; Telegram Bot Integratsiya Shartnomasi</h3>
          <p style="font-size:0.86rem; color:var(--text-secondary);">
            Kelajakda xavfsiz server ulanganda quyidagi API endpointlar ishlatiladi:
            <code>${BACKEND_API_CONTRACTS.createPaymentRequest}</code>,
            <code>${BACKEND_API_CONTRACTS.getAdminPayments}</code>,
            <code>${BACKEND_API_CONTRACTS.approvePayment}</code>,
            <code>${BACKEND_API_CONTRACTS.rejectPayment}</code>.
          </p>
        </div>
      `;
    } else if (state.adminTab === 'users') {
      content.innerHTML = `
        <h2 style="margin-bottom:14px;">Barcha foydalanuvchilar</h2>
        <div class="search-box" style="margin-bottom:16px; max-width:400px;">
          <input type="text" id="adminUserSearch" placeholder="Ism, email yoki telefon bo'yicha qidirish..." />
        </div>
        <div class="table-wrap glass-card">
          <table>
            <thead><tr><th>ID</th><th>To'liq ism</th><th>Email</th><th>Telefon</th><th>Sana</th><th>Sotib olingan kurslar</th><th>Holat</th></tr></thead>
            <tbody id="adminUsersTbody"></tbody>
          </table>
        </div>
      `;
      const renderUserRows = (q = '') => {
        const rows = state.users.filter(u => `${u.firstName} ${u.lastName} ${u.email} ${u.phone}`.toLowerCase().includes(q.toLowerCase()));
        document.getElementById('adminUsersTbody').innerHTML = rows.map(u => {
          const count = state.payments.filter(p => p.userId === u.id && p.status === 'APPROVED').length;
          return `<tr><td>${u.id}</td><td>${u.firstName} ${u.lastName}</td><td>${u.email}</td><td>${u.phone}</td><td>${u.regDate}</td><td>${count} ta</td><td><span class="status-pill status-approved">${u.status}</span></td></tr>`;
        }).join('');
      };
      renderUserRows();
      document.getElementById('adminUserSearch').addEventListener('input', e => renderUserRows(e.target.value));
    } else if (state.adminTab === 'payments' || state.adminTab === 'approvals') {
      const onlyPending = state.adminTab === 'approvals';
      content.innerHTML = `
        <h2 style="margin-bottom:14px;">${onlyPending ? "To'lovlarni tasdiqlash" : "Barcha to'lovlar tarixi"}</h2>
        <div style="display:flex; gap:10px; flex-wrap:wrap; margin-bottom:16px;">
          <input type="text" id="adminPaySearch" placeholder="O'quvchi yoki kurs nomi..." style="background:var(--bg-input); border:1px solid var(--glass-border); border-radius:10px; padding:9px 12px;" />
          ${!onlyPending ? `<select id="adminPayFilter" style="background:var(--bg-input); border:1px solid var(--glass-border); border-radius:10px; padding:9px 12px;">
            <option value="ALL">Barcha holatlar</option>
            <option value="PENDING">Kutilmoqda</option>
            <option value="APPROVED">Tasdiqlangan</option>
            <option value="REJECTED">Rad etilgan</option>
          </select>` : ''}
        </div>
        <div class="table-wrap glass-card">
          <table>
            <thead><tr><th>O'quvchi</th><th>Kurs</th><th>Narx</th><th>To'lov ma'lumoti</th><th>Sana</th><th>Holat</th><th>Amallar</th></tr></thead>
            <tbody id="adminPayTbody"></tbody>
          </table>
        </div>
      `;

      const renderPayRows = () => {
        const q = (document.getElementById('adminPaySearch')?.value || '').toLowerCase();
        const st = onlyPending ? 'PENDING' : (document.getElementById('adminPayFilter')?.value || 'ALL');
        const list = state.payments.filter(p => (st === 'ALL' || p.status === st) && `${p.studentName} ${p.courseName} ${p.id}`.toLowerCase().includes(q));
        document.getElementById('adminPayTbody').innerHTML = list.length ? list.map(p => `
          <tr>
            <td><strong>${p.studentName}</strong><br><small>${p.phone}</small></td>
            <td>${p.courseName}</td>
            <td>${formatSum(p.price)}</td>
            <td>${p.reference}<br><small>${p.receiptName}</small></td>
            <td>${p.date}</td>
            <td><span class="status-pill status-${p.status.toLowerCase()}">${p.status === 'APPROVED' ? 'Tasdiqlangan' : p.status === 'PENDING' ? 'Kutilmoqda' : 'Rad etilgan'}</span></td>
            <td>
              <div style="display:flex; gap:6px; flex-wrap:wrap;">
                ${p.status === 'PENDING' ? `
                  <button type="button" class="btn btn-success btn-sm" data-approve-pay="${p.id}">Tasdiqlash</button>
                  <button type="button" class="btn btn-danger btn-sm" data-reject-pay="${p.id}">Rad etish</button>
                ` : ''}
                <button type="button" class="btn btn-glass btn-sm" data-view-pay="${p.id}">Batafsil</button>
              </div>
            </td>
          </tr>
        `).join('') : `<tr><td colspan="7">So'rovlar topilmadi.</td></tr>`;
      };
      renderPayRows();
      document.getElementById('adminPaySearch').addEventListener('input', renderPayRows);
      const filterSel = document.getElementById('adminPayFilter');
      if (filterSel) filterSel.addEventListener('change', renderPayRows);

      document.getElementById('adminPayTbody').addEventListener('click', async e => {
        const appBtn = e.target.closest('[data-approve-pay]');
        if (appBtn) {
          const pay = state.payments.find(x => x.id === appBtn.dataset.approvePay);
          if (pay) {
            pay.status = 'APPROVED';
            await approvePaymentOnBackend(pay.id);
            saveState();
            renderAdminDashboard();
            renderCourses();
            showToast(`To'lov ${pay.id} tasdiqlandi! Kurs ochildi.`);
          }
          return;
        }
        const rejBtn = e.target.closest('[data-reject-pay]');
        if (rejBtn) {
          const pay = state.payments.find(x => x.id === rejBtn.dataset.rejectPay);
          if (pay) openRejectReasonModal(pay);
          return;
        }
        const viewBtn = e.target.closest('[data-view-pay]');
        if (viewBtn) {
          const pay = state.payments.find(x => x.id === viewBtn.dataset.viewPay);
          if (pay) {
            document.getElementById('infoModalBody').innerHTML = `
              <h3>To'lov tafsilotlari: ${pay.id}</h3>
              <div class="telegram-demo-box">${buildTelegramNotificationPreview(pay)}</div>
            `;
            openModal('infoModal');
          }
        }
      });
    } else if (state.adminTab === 'courses') {
      content.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px; margin-bottom:16px;">
          <h2>Kurslarni boshqarish</h2>
          <button type="button" id="addNewCourseBtn" class="btn btn-primary btn-sm">+ Yangi kurs qo'shish</button>
        </div>
        <div class="table-wrap glass-card">
          <table>
            <thead><tr><th>Yo'nalish</th><th>Kurs nomi</th><th>Narx</th><th>Darslar</th><th>Amallar</th></tr></thead>
            <tbody>
              ${state.courses.map(c => `
                <tr>
                  <td>${c.category}</td>
                  <td>${c.title}</td>
                  <td>${formatSum(c.price)}</td>
                  <td>${c.lessons.length} ta</td>
                  <td>
                    <div style="display:flex; gap:6px;">
                      <button type="button" class="btn btn-glass btn-sm" data-edit-course="${c.id}">Tahrirlash</button>
                      <button type="button" class="btn btn-danger btn-sm" data-del-course="${c.id}">O'chirish</button>
                    </div>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;

      document.getElementById('addNewCourseBtn').addEventListener('click', () => openCourseEditorModal(null));
      content.querySelectorAll('[data-edit-course]').forEach(b => b.addEventListener('click', () => openCourseEditorModal(b.dataset.editCourse)));
      content.querySelectorAll('[data-del-course]').forEach(b => b.addEventListener('click', () => {
        state.courses = state.courses.filter(x => x.id !== b.dataset.delCourse);
        saveState();
        renderCategories();
        renderCourses();
        renderAdminDashboard();
        showToast("Kurs o'chirildi.");
      }));
    } else if (state.adminTab === 'reviews') {
      content.innerHTML = `
        <h2 style="margin-bottom:14px;">O'quvchilar fikrini moderatsiya qilish</h2>
        <div class="table-wrap glass-card">
          <table>
            <thead><tr><th>O'quvchi</th><th>Kurs</th><th>Baho</th><th>Fikr</th><th>Sana</th><th>Amal</th></tr></thead>
            <tbody>
              ${state.reviews.map(r => `
                <tr>
                  <td>${r.studentName}</td>
                  <td>${r.courseName}</td>
                  <td>${'★'.repeat(r.rating)}</td>
                  <td>${r.comment}</td>
                  <td>${r.date}</td>
                  <td><button type="button" class="btn btn-danger btn-sm" data-del-rev="${r.id}">O'chirish</button></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;
      content.querySelectorAll('[data-del-rev]').forEach(b => b.addEventListener('click', () => {
        state.reviews = state.reviews.filter(x => x.id !== b.dataset.delRev);
        saveState();
        renderReviews();
        renderAdminDashboard();
        showToast("Fikr o'chirildi.");
      }));
    } else if (state.adminTab === 'settings') {
      content.innerHTML = `
        <h2 style="margin-bottom:14px;">To'lov va Platforma sozlamalari</h2>
        <form id="adminSettingsForm" class="glass-card" style="padding:22px; max-width:600px;">
          <div class="form-group"><label>To'lov karta raqami</label><input type="text" id="setCard" value="${state.paymentSettings.cardNumber}" required /></div>
          <div class="form-group"><label>Karta egasi / Kompaniya</label><input type="text" id="setHolder" value="${state.paymentSettings.cardHolder}" required /></div>
          <div class="form-group"><label>To'lov yo'riqnomasi</label><textarea id="setInstr" rows="3" required>${state.paymentSettings.instructions}</textarea></div>
          <div style="display:flex; gap:10px; flex-wrap:wrap;">
            <button type="submit" class="btn btn-primary btn-sm">Sozlamalarni saqlash</button>
            <button type="button" id="testTelegramBtn" class="btn btn-outline-cyan btn-sm">🤖 Telegram botga test xabar yuborish</button>
          </div>
          <p id="testTelegramResult" style="margin-top:12px; font-size:0.85rem;"></p>
        </form>
      `;
      document.getElementById('adminSettingsForm').addEventListener('submit', e => {
        e.preventDefault();
        state.paymentSettings.cardNumber = document.getElementById('setCard').value.trim();
        state.paymentSettings.cardHolder = document.getElementById('setHolder').value.trim();
        state.paymentSettings.instructions = document.getElementById('setInstr').value.trim();
        saveState();
        showToast("To'lov sozlamalari saqlandi!");
      });
      document.getElementById('testTelegramBtn').addEventListener('click', async () => {
        const resEl = document.getElementById('testTelegramResult');
        resEl.textContent = "Yuborilmoqda...";
        const r = await sendTelegramEvent('TEST_PING');
        if (r.ok) {
          resEl.style.color = 'var(--success)';
          resEl.textContent = "✅ Test xabari Telegram botga muvaffaqiyatli yuborildi!";
        } else {
          resEl.style.color = 'var(--danger)';
          resEl.textContent = `❌ Xatolik: ${r.error}`;
        }
      });
    }
  }

  function openRejectReasonModal(pay) {
    document.getElementById('infoModalBody').innerHTML = `
      <h3>To'lovni rad etish (${pay.id})</h3>
      <form id="rejectReasonForm" style="margin-top:14px;">
        <div class="form-group">
          <label for="rejReasonInput">Rad etish sababi (ixtiyoriy)</label>
          <input type="text" id="rejReasonInput" placeholder="Masalan: Chek summasi mos kelmadi" />
        </div>
        <button type="submit" class="btn btn-danger btn-block">Rad etishni tasdiqlash</button>
      </form>
    `;
    document.getElementById('rejectReasonForm').addEventListener('submit', async e => {
      e.preventDefault();
      const reason = document.getElementById('rejReasonInput').value.trim() || "Administrator tomonidan rad etildi";
      pay.status = 'REJECTED';
      pay.rejectionReason = reason;
      await rejectPaymentOnBackend(pay.id, reason);
      saveState();
      closeModal('infoModal');
      renderAdminDashboard();
      showToast(`To'lov ${pay.id} rad etildi.`);
    });
    openModal('infoModal');
  }

  function openCourseEditorModal(courseId) {
    const existing = courseId ? state.courses.find(c => c.id === courseId) : null;
    document.getElementById('infoModalBody').innerHTML = `
      <h3>${existing ? 'Kursni tahrirlash' : "Yangi kurs qo'shish"}</h3>
      <form id="courseEditorForm" style="margin-top:14px;">
        <div class="form-group"><label>Yo'nalish nomi</label><input type="text" id="edCat" value="${existing ? existing.category : ''}" required /></div>
        <div class="form-group"><label>Kurs sarlavhasi</label><input type="text" id="edTitle" value="${existing ? existing.title : ''}" required /></div>
        <div class="form-row-2">
          <div class="form-group"><label>Narxi (so'm)</label><input type="number" id="edPrice" value="${existing ? existing.price : 800000}" required /></div>
          <div class="form-group"><label>Daraja</label><input type="text" id="edLevel" value="${existing ? existing.level : "Boshlang'ich"}" required /></div>
        </div>
        <div class="form-group"><label>Qisqa tavsif</label><textarea id="edDesc" rows="2" required>${existing ? existing.shortDesc : ''}</textarea></div>
        <div class="form-group"><label>Rasm URL</label><input type="url" id="edImg" value="${existing ? existing.image : 'https://images.unsplash.com/photo-1509966756634-9c23dd6e6815?auto=format&fit=crop&w=1000&q=80'}" required /></div>
        <button type="submit" class="btn btn-primary btn-block">Saqlash</button>
      </form>
    `;
    document.getElementById('courseEditorForm').addEventListener('submit', e => {
      e.preventDefault();
      if (existing) {
        existing.category = document.getElementById('edCat').value.trim();
        existing.title = document.getElementById('edTitle').value.trim();
        existing.price = Number(document.getElementById('edPrice').value);
        existing.level = document.getElementById('edLevel').value.trim();
        existing.shortDesc = document.getElementById('edDesc').value.trim();
        existing.image = document.getElementById('edImg').value.trim();
      } else {
        const key = 'custom-' + Date.now();
        state.courses.push({
          id: key,
          category: document.getElementById('edCat').value.trim(),
          icon: '📘',
          title: document.getElementById('edTitle').value.trim(),
          shortDesc: document.getElementById('edDesc').value.trim(),
          fullDesc: document.getElementById('edDesc').value.trim(),
          objectives: ["Amaliy ko'nikmalar egallash"],
          skills: ['Amaliyot', 'Loyiha'],
          instructor: { name: 'EDUVERSE Mentori', role: 'Ekspert' },
          price: Number(document.getElementById('edPrice').value),
          durationHours: 35,
          durationLabel: '35 soat',
          level: document.getElementById('edLevel').value.trim(),
          popularity: 80,
          createdAt: new Date().toISOString().slice(0, 10),
          image: document.getElementById('edImg').value.trim(),
          lessons: buildThirtyLessons(key, 'zJSY8tbf_ys', Array.from({ length: 10 }, (_, i) => `Kirish mavzusi ${i + 1}`), Array.from({ length: 20 }, (_, i) => `Amaliy mavzu ${i + 11}`))
        });
      }
      saveState();
      closeModal('infoModal');
      renderCategories();
      renderCourses();
      renderAdminDashboard();
      showToast("Kurs ma'lumotlari saqlandi!");
    });
    openModal('infoModal');
  }

  function updatePendingBadge() {
    const count = state.payments.filter(p => p.status === 'PENDING').length;
    const badge = document.getElementById('pendingBadge');
    if (badge) badge.textContent = count;
  }

  // Reviews
  function renderReviews() {
    const grid = document.getElementById('testimonialsGrid');
    grid.innerHTML = state.reviews.map(r => `
      <article class="testimonial-card glass-card">
        <div class="testimonial-stars">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</div>
        <p class="testimonial-quote">"${r.comment}"</p>
        <div class="testimonial-author">
          <div class="author-avatar">${r.avatar}</div>
          <div>
            <strong>${r.studentName}</strong>
            <span>${r.courseName} • ${r.date}</span>
          </div>
        </div>
      </article>
    `).join('');

    const sel = document.getElementById('reviewCourseSelect');
    sel.innerHTML = state.courses.map(c => `<option value="${c.id}">${c.title}</option>`).join('');
  }

  function updateReviewEligibility() {
    const hint = document.getElementById('reviewEligibilityHint');
    if (!state.currentUser) {
      hint.textContent = "Fikr qoldirish uchun tizimga kiring va kamida 1 ta kursni xarid qiling";
      return;
    }
    const approved = state.payments.filter(p => p.userId === state.currentUser.id && p.status === 'APPROVED');
    hint.textContent = approved.length
      ? `Siz ${approved.length} ta tasdiqlangan kurs bo'yicha fikr qoldirishingiz mumkin`
      : "Fikr qoldirish uchun kamida 1 ta tasdiqlangan kursingiz bo'lishi kerak";
  }

  // FAQ
  function renderFAQ() {
    const list = document.getElementById('faqList');
    list.innerHTML = FAQ_DATA.map((f, i) => `
      <div class="faq-item ${i === 0 ? 'open' : ''}">
        <button type="button" class="faq-q">${f.q}<span>+</span></button>
        <div class="faq-a">${f.a}</div>
      </div>
    `).join('');
    list.querySelectorAll('.faq-q').forEach(btn => btn.addEventListener('click', () => btn.parentElement.classList.toggle('open')));
  }

  // Cart & Comparison
  function updateCartUI() {
    document.getElementById('cartCount').textContent = state.cart.length;
    const list = state.courses.filter(c => state.cart.includes(c.id));
    const itemsEl = document.getElementById('cartItems');
    itemsEl.innerHTML = list.length ? list.map(c => `
      <div class="cart-item">
        <img src="${c.image}" alt="${c.title}" />
        <div style="flex:1;"><h4 style="font-size:0.86rem;">${c.title}</h4><span class="cyan-text">${formatSum(c.price)}</span></div>
        <button type="button" class="close-btn" data-rem-cart="${c.id}">&times;</button>
      </div>
    `).join('') : `<p style="color:var(--text-muted); text-align:center; margin-top:30px;">Savatingiz bo'sh.</p>`;
    const total = list.reduce((s, c) => s + c.price, 0);
    document.getElementById('cartTotal').textContent = formatSum(total);
  }

  function updateCompareUI() {
    document.getElementById('compareCount').textContent = state.compareList.length;
  }

  function openCompareModal() {
    const list = state.courses.filter(c => state.compareList.includes(c.id));
    const body = document.getElementById('compareModalBody');
    if (!list.length) {
      body.innerHTML = `<h3>Kurslarni solishtirish</h3><p style="margin-top:10px; color:var(--text-secondary);">Solishtirish uchun kurs kartalaridagi ⇄ tugmasini bosing (3 tagacha).</p>`;
    } else {
      body.innerHTML = `
        <h3 style="margin-bottom:14px;">Kurslarni solishtirish</h3>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Ko'rsatkich</th>${list.map(c => `<th>${c.category}</th>`).join('')}</tr></thead>
            <tbody>
              <tr><td>Nomi</td>${list.map(c => `<td>${c.title}</td>`).join('')}</tr>
              <tr><td>Narx</td>${list.map(c => `<td class="cyan-text">${formatSum(c.price)}</td>`).join('')}</tr>
              <tr><td>Daraja</td>${list.map(c => `<td>${c.level}</td>`).join('')}</tr>
              <tr><td>Davomiylik</td>${list.map(c => `<td>${c.durationLabel}</td>`).join('')}</tr>
              <tr><td>Darslar soni</td>${list.map(c => `<td>${c.lessons.length} ta</td>`).join('')}</tr>
              <tr><td>Ustoz</td>${list.map(c => `<td>${c.instructor.name}</td>`).join('')}</tr>
            </tbody>
          </table>
        </div>
      `;
    }
    openModal('compareModal');
  }

  // Modals & Auth UI
  function openModal(id) {
    const m = document.getElementById(id);
    if (m) { m.classList.add('open'); m.setAttribute('aria-hidden', 'false'); }
  }
  function closeModal(id) {
    const m = document.getElementById(id);
    if (m) { m.classList.remove('open'); m.setAttribute('aria-hidden', 'true'); }
  }

  function updateAuthUI() {
    const logged = !!state.currentUser;
    document.getElementById('authButtons').classList.toggle('hidden', logged);
    document.getElementById('openUserDashBtn').classList.toggle('hidden', !logged);
    document.getElementById('mobileLoginBtn').classList.toggle('hidden', logged);
    document.getElementById('mobileRegisterBtn').classList.toggle('hidden', logged);
    document.getElementById('mobileUserDashBtn').classList.toggle('hidden', !logged);
    if (logged) document.getElementById('navUserName').textContent = state.currentUser.firstName;
  }

  // Animated Counters
  function initCounters() {
    const obs = new IntersectionObserver((entries, o) => {
      entries.forEach(en => {
        if (!en.isIntersecting) return;
        const el = en.target;
        const target = Number(el.dataset.target);
        const suffix = el.dataset.suffix || '';
        const start = performance.now();
        function tick(now) {
          const p = Math.min((now - start) / 1100, 1);
          el.textContent = Math.floor(p * target) + suffix;
          if (p < 1) requestAnimationFrame(tick);
        }
        requestAnimationFrame(tick);
        o.unobserve(el);
      });
    }, { threshold: 0.3 });
    document.querySelectorAll('.stat-number').forEach(el => obs.observe(el));
  }

  // Bind Global Events
  function bindEvents() {
    window.addEventListener('scroll', () => {
      document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 25);
    });

    // Smooth scroll links
    document.querySelectorAll('[data-scroll]').forEach(el => {
      el.addEventListener('click', e => {
        e.preventDefault();
        const targetId = el.dataset.scroll;
        if (state.activeView !== 'home') switchView('home');
        document.getElementById('mobileDrawer').classList.remove('open');
        setTimeout(() => document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth' }), 60);
      });
    });

    // Theme
    document.getElementById('themeToggleBtn').addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme();
      saveState();
    });

    // Mobile drawer
    document.getElementById('mobileMenuBtn').addEventListener('click', () => document.getElementById('mobileDrawer').classList.add('open'));
    document.getElementById('closeMobileBtn').addEventListener('click', () => document.getElementById('mobileDrawer').classList.remove('open'));

    // Hero free intro
    document.getElementById('freeIntroBtn').addEventListener('click', () => switchView('courseDetail', 'frontend'));

    // Filters
    document.getElementById('courseSearch').addEventListener('input', e => { state.filters.search = e.target.value; renderCourses(); });
    document.getElementById('levelFilter').addEventListener('change', e => { state.filters.level = e.target.value; renderCourses(); });
    document.getElementById('priceFilter').addEventListener('change', e => { state.filters.price = e.target.value; renderCourses(); });
    document.getElementById('durationFilter').addEventListener('change', e => { state.filters.duration = e.target.value; renderCourses(); });
    document.getElementById('sortFilter').addEventListener('change', e => { state.filters.sort = e.target.value; renderCourses(); });
    document.getElementById('categoryFilterPills').addEventListener('click', e => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      state.filters.category = btn.dataset.cat;
      renderCategories();
      renderCourses();
    });
    document.getElementById('resetFiltersBtn').addEventListener('click', () => {
      state.filters = { category: 'all', search: '', level: 'all', price: 'all', duration: 'all', sort: 'popular' };
      document.getElementById('courseSearch').value = '';
      document.getElementById('levelFilter').value = 'all';
      document.getElementById('priceFilter').value = 'all';
      document.getElementById('durationFilter').value = 'all';
      document.getElementById('sortFilter').value = 'popular';
      renderCategories();
      renderCourses();
    });

    // Global click delegation for course cards, buy, cart, favorites, compare
    document.addEventListener('click', e => {
      const openCourse = e.target.closest('[data-open-course]');
      if (openCourse) { switchView('courseDetail', openCourse.dataset.openCourse); return; }

      const buyCourse = e.target.closest('[data-buy-course]');
      if (buyCourse) { startPurchaseFlow(buyCourse.dataset.buyCourse); return; }

      const addCart = e.target.closest('[data-add-cart]');
      if (addCart) {
        const id = addCart.dataset.addCart;
        if (!state.cart.includes(id)) {
          state.cart.push(id);
          saveState();
          updateCartUI();
          showToast("Kurs savatga qo'shildi!");
        }
        document.getElementById('cartDrawer').classList.add('open');
        return;
      }

      const favBtn = e.target.closest('[data-fav]');
      if (favBtn) {
        const id = favBtn.dataset.fav;
        state.favorites = state.favorites.includes(id) ? state.favorites.filter(x => x !== id) : [...state.favorites, id];
        saveState();
        renderCourses();
        showToast("Sevimli kurslar yangilandi.");
        return;
      }

      const compBtn = e.target.closest('[data-compare]');
      if (compBtn) {
        const id = compBtn.dataset.compare;
        if (state.compareList.includes(id)) state.compareList = state.compareList.filter(x => x !== id);
        else if (state.compareList.length < 3) state.compareList.push(id);
        else showToast("Ko'pi bilan 3 ta kursni solishtirish mumkin.");
        saveState();
        updateCompareUI();
        renderCourses();
        return;
      }

      const remCart = e.target.closest('[data-rem-cart]');
      if (remCart) {
        state.cart = state.cart.filter(x => x !== remCart.dataset.remCart);
        saveState();
        updateCartUI();
        return;
      }

      const closeEl = e.target.closest('[data-close]');
      if (closeEl) closeModal(closeEl.dataset.close);
    });

    // Cart & Compare drawers
    document.getElementById('openCartBtn').addEventListener('click', () => document.getElementById('cartDrawer').classList.add('open'));
    document.getElementById('closeCartBtn').addEventListener('click', () => document.getElementById('cartDrawer').classList.remove('open'));
    document.getElementById('cartBackdrop').addEventListener('click', () => document.getElementById('cartDrawer').classList.remove('open'));
    document.getElementById('cartCheckoutBtn').addEventListener('click', () => {
      document.getElementById('cartDrawer').classList.remove('open');
      if (!state.cart.length) { showToast("Savatingiz bo'sh!"); return; }
      startPurchaseFlow(state.cart[0]);
    });
    document.getElementById('openCompareBtn').addEventListener('click', openCompareModal);

    // Auth Modal & Password Visibility
    document.querySelectorAll('.toggle-pass').forEach(btn => {
      btn.addEventListener('click', () => {
        const inp = document.getElementById(btn.dataset.target);
        inp.type = inp.type === 'password' ? 'text' : 'password';
      });
    });

    const switchAuth = mode => {
      document.getElementById('tabLogin').classList.toggle('active', mode === 'login');
      document.getElementById('tabRegister').classList.toggle('active', mode === 'register');
      document.getElementById('loginForm').classList.toggle('hidden', mode !== 'login');
      document.getElementById('registerForm').classList.toggle('hidden', mode !== 'register');
    };
    document.getElementById('tabLogin').addEventListener('click', () => switchAuth('login'));
    document.getElementById('tabRegister').addEventListener('click', () => switchAuth('register'));
    document.getElementById('openLoginBtn').addEventListener('click', () => { switchAuth('login'); openModal('authModal'); });
    document.getElementById('openRegisterBtn').addEventListener('click', () => { switchAuth('register'); openModal('authModal'); });
    document.getElementById('mobileLoginBtn').addEventListener('click', () => { document.getElementById('mobileDrawer').classList.remove('open'); switchAuth('login'); openModal('authModal'); });
    document.getElementById('mobileRegisterBtn').addEventListener('click', () => { document.getElementById('mobileDrawer').classList.remove('open'); switchAuth('register'); openModal('authModal'); });

    document.getElementById('loginForm').addEventListener('submit', e => {
      e.preventDefault();
      const ident = document.getElementById('loginIdentifier').value.trim().toLowerCase();
      const pass = document.getElementById('loginPassword').value;
      const err = document.getElementById('loginError');
      const user = state.users.find(u => (u.email.toLowerCase() === ident || u.phone === ident) && u.password === pass);
      if (!user) {
        err.textContent = "Email/telefon yoki parol noto'g'ri!";
        err.classList.remove('hidden');
        return;
      }
      err.classList.add('hidden');
      state.currentUser = user;
      saveState();
      updateAuthUI();
      updateReviewEligibility();
      renderCourses();
      closeModal('authModal');
      showToast(`Xush kelibsiz, ${user.firstName}!`);
    });

    document.getElementById('registerForm').addEventListener('submit', e => {
      e.preventDefault();
      const firstName = document.getElementById('regFirstName').value.trim();
      const lastName = document.getElementById('regLastName').value.trim();
      const phone = document.getElementById('regPhone').value.trim();
      const email = document.getElementById('regEmail').value.trim();
      const pass = document.getElementById('regPassword').value;
      const confirmPass = document.getElementById('regConfirmPassword').value;
      const err = document.getElementById('registerError');

      if (!firstName || !lastName || !phone || !email || pass.length < 6) {
        err.textContent = "Barcha maydonlarni to'g'ri to'ldiring (parol kamida 6 belgi).";
        err.classList.remove('hidden');
        return;
      }
      if (pass !== confirmPass) {
        err.textContent = "Parollar bir-biriga mos kelmadi!";
        err.classList.remove('hidden');
        return;
      }
      if (state.users.some(u => u.email.toLowerCase() === email.toLowerCase() || u.phone === phone)) {
        err.textContent = "Ushbu email yoki telefon raqami allaqachon ro'yxatdan o'tgan.";
        err.classList.remove('hidden');
        return;
      }

      err.classList.add('hidden');
      const newUser = {
        id: 'USR-' + Math.floor(100 + Math.random() * 900),
        firstName, lastName, phone, email, password: pass,
        regDate: new Date().toISOString().slice(0, 10),
        status: 'Faol'
      };
      state.users.push(newUser);
      state.currentUser = newUser;
      saveState();
      updateAuthUI();
      updateReviewEligibility();
      closeModal('authModal');
      showToast("Ro'yxatdan o'tish muvaffaqiyatli yakunlandi!");
      sendTelegramEvent('NEW_REGISTRATION', newUser).then(r => {
        if (!r.ok) showToast(`Telegram xabarnoma yuborilmadi: ${r.error}`);
      });
    });

    // User & Admin Dashboard Navigation
    document.getElementById('openUserDashBtn').addEventListener('click', () => switchView('userDashboard'));
    document.getElementById('mobileUserDashBtn').addEventListener('click', () => { document.getElementById('mobileDrawer').classList.remove('open'); switchView('userDashboard'); });
    document.getElementById('footerUserDashBtn').addEventListener('click', () => switchView('userDashboard'));

    document.getElementById('openAdminBtn').addEventListener('click', () => switchView('admin'));
    document.getElementById('mobileAdminBtn').addEventListener('click', () => { document.getElementById('mobileDrawer').classList.remove('open'); switchView('admin'); });
    document.getElementById('footerAdminBtn').addEventListener('click', () => switchView('admin'));

    document.getElementById('adminNav').addEventListener('click', e => {
      const btn = e.target.closest('[data-admin-tab]');
      if (!btn) return;
      const tab = btn.dataset.adminTab;
      document.getElementById('adminSidebar').classList.remove('open');
      if (tab === 'exit') { switchView('home'); return; }
      state.adminTab = tab;
      renderAdminDashboard();
    });
    document.getElementById('adminMobileToggle').addEventListener('click', () => document.getElementById('adminSidebar').classList.toggle('open'));

    // Review Form
    document.getElementById('reviewForm').addEventListener('submit', e => {
      e.preventDefault();
      if (!state.currentUser) { showToast("Fikr qoldirish uchun avval tizimga kiring."); openModal('authModal'); return; }
      const courseId = document.getElementById('reviewCourseSelect').value;
      const hasApproved = state.payments.some(p => p.userId === state.currentUser.id && p.courseId === courseId && p.status === 'APPROVED');
      if (!hasApproved) { showToast("Faqat sotib olingan va tasdiqlangan kursga fikr qoldira olasiz."); return; }

      const course = state.courses.find(c => c.id === courseId);
      const rating = Number(document.getElementById('reviewRating').value);
      const comment = document.getElementById('reviewComment').value.trim();
      state.reviews.unshift({
        id: 'REV-' + Date.now(),
        userId: state.currentUser.id,
        studentName: `${state.currentUser.firstName} ${state.currentUser.lastName}`,
        avatar: state.currentUser.firstName[0] + state.currentUser.lastName[0],
        courseId,
        courseName: course ? course.category : courseId,
        rating,
        comment,
        date: new Date().toISOString().slice(0, 10)
      });
      saveState();
      renderReviews();
      e.target.reset();
      showToast("Fikringiz uchun rahmat! Sharh joylandi.");
    });

    // Contact, Legal & 404
    document.getElementById('contactForm').addEventListener('submit', e => {
      e.preventDefault();
      e.target.reset();
      showToast("Xabaringiz qabul qilindi! Tez orada javob beramiz.");
    });
    document.getElementById('openPrivacyBtn').addEventListener('click', () => {
      document.getElementById('infoModalBody').innerHTML = `<h3>Maxfiylik siyosati</h3><p style="margin-top:10px; color:var(--text-secondary); font-size:0.9rem;">EDUVERSE demo platformasida kiritilgan ma'lumotlar faqat sizning brauzeringizdagi localStorage xotirasida saqlanadi va uchinchi shaxslarga uzatilmaydi.</p>`;
      openModal('infoModal');
    });
    document.getElementById('openTermsBtn').addEventListener('click', () => {
      document.getElementById('infoModalBody').innerHTML = `<h3>Foydalanish shartlari</h3><p style="margin-top:10px; color:var(--text-secondary); font-size:0.9rem;">Kurs materiallari faqat shaxsiy ta'lim olish maqsadida taqdim etiladi. Tasdiqlangan to'lovdan so'ng barcha darslarga kirish ochiladi.</p>`;
      openModal('infoModal');
    });
    document.getElementById('test404Btn').addEventListener('click', () => switchView('404'));
    document.getElementById('backHomeFrom404').addEventListener('click', () => switchView('home'));
    document.getElementById('footerFavoritesBtn').addEventListener('click', () => {
      const favs = state.courses.filter(c => state.favorites.includes(c.id));
      document.getElementById('infoModalBody').innerHTML = `<h3>Sevimli kurslar (${favs.length})</h3><div style="margin-top:12px;">${favs.length ? favs.map(c => `<p style="margin-bottom:8px;">♥ <strong>${c.title}</strong> — <span class="cyan-text">${formatSum(c.price)}</span></p>`).join('') : "<p>Hozircha sevimli kurslar yo'q.</p>"}</div>`;
      openModal('infoModal');
    });
  }

  // Initialize Platform
  window.addEventListener('DOMContentLoaded', () => {
    loadState();
    applyTheme();
    renderCategories();
    renderCourses();
    renderReviews();
    renderFAQ();
    updateAuthUI();
    updateCartUI();
    updateCompareUI();
    updateReviewEligibility();
    updatePendingBadge();
    bindEvents();
    initCounters();

    setTimeout(() => {
      document.getElementById('preloader').classList.add('hide');
    }, 500);
  });
})();
