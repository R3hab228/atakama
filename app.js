

/* ===== ШАГ 1: ИНИЦИАЛИЗАЦИЯ SUPABASE ===== */
const SUPABASE_URL      = 'https://idbnahwqwfxepxzddedi.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_riwhJfWGbIfg_XIN_RzS8Q_EjUgPEjM';
const TELEGRAM_BOT_TOKEN = '8692057699:AAEO9QYe0tEXohCY8jO1RjquAtseXwtpszM'; // ШАГ 5
const TELEGRAM_CHAT_ID   = '6255912849';   // ШАГ 5
const NOVA_POSHTA_KEY    = 'c16cf931e4bae89d0dd6186ff4f3c082';   // ШАГ 5

/* ================================================================
   CLOUDINARY — загрузка изображений (вместо Supabase Storage)
   Замени на свои значения из Cloudinary Dashboard:
   - CLOUDINARY_CLOUD_NAME: Settings > Account > Cloud name
   - CLOUDINARY_UPLOAD_PRESET: Settings > Upload > Add upload preset
     (тип: Unsigned, папку можно назвать "atakama")
================================================================ */
const CLOUDINARY_CLOUD_NAME    = 'dfwf48ibu';
const CLOUDINARY_UPLOAD_PRESET = 'atakama';

/* ================================================================
   БЕЗОПАСНОСТЬ: обёртка DOMPurify
   Все пользовательские строки перед вставкой в innerHTML
   обязательно прогоняются через sanitize().
================================================================ */
function sanitize(str) {
  if (typeof str !== 'string') return '';
  return DOMPurify.sanitize(str, { ALLOWED_TAGS: [], ALLOWED_ATTR: [] });
}

const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

/* Текущий авторизованный пользователь */
let currentUser        = null; // { username, id, email }
let currentUserProfile = null; // профиль из таблицы users

/* ===== ШАГ 2: СЛУШАТЕЛЬ СЕССИИ ===== */
supabase.auth.onAuthStateChange(async (event, session) => {
  if (session?.user) {
    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('id', session.user.id)
      .single();
    if (profile) {
      currentUserProfile = profile;
      currentUser = { id: profile.id, username: profile.username, email: profile.email };
      /* синхронизируем usersDB для всех старых функций рендера */
      usersDB[profile.username] = {
        regDate:     profile.created_at ? new Date(profile.created_at).toLocaleDateString('ru') : '—',
        karma:       profile.karma || 0,
        subbed:      false, voted: 0,
        verified:    false,
        city:        profile.city || '—',
        bio:         profile.bio  || '',
        nickColor:   '#ffffff',
        avatarColor: '#00aaff',
        avatar:      profile.avatar_url || null,
        reviews:     []
      };
    }
  } else {
    currentUser        = null;
    currentUserProfile = null;
  }
  renderSidebarAuth();
});

/* ===== ЛОКАЛЬНАЯ БД (ФОЛЛБЭК / ДЕМ-ДАННЫЕ) ===== */
const usersDB = {
  "SkaterBoy88": {regDate:"12.04.2005",karma:0,subbed:false,voted:0,verified:true,city:"Москва",bio:"Катаюсь с 2001. Скейт — жизнь.",nickColor:"#ffffff",avatarColor:"#00aaff",avatar:null,
    reviews:[{author:"RockFan99",type:"buy",pos:true,text:"Всё чётко, джинсы 1 в 1 как на фото.",date:"10.01.2026"},{author:"PunkGirl",type:"buy",pos:true,text:"Нормальный пацан, без кидалова.",date:"05.02.2026"}]},
  "GothGirl90":  {regDate:"05.09.2006",karma:0,subbed:false,voted:0,verified:false,city:"Питер",bio:"",nickColor:"#cc88ff",avatarColor:"#550055",avatar:null,
    reviews:[{author:"EmoBoy77",type:"buy",pos:true,text:"Ремень отличный, как описала.",date:"14.02.2026"}]},
  "Satan666":    {regDate:"01.01.2007",karma:0,subbed:false,voted:0,verified:false,city:"Новосиб",bio:"Metal is my religion.",nickColor:"#ff4444",avatarColor:"#440000",avatar:null,
    reviews:[{author:"MetalHead",type:"buy",pos:false,text:"Тянул неделю с отправкой.",date:"20.02.2026"}]},
  "CoreyT_Fan":  {regDate:"15.08.2006",karma:0,subbed:false,voted:0,verified:true,city:"Москва",bio:"",nickColor:"#ffffff",avatarColor:"#000066",avatar:null,reviews:[]},
  "Biker_Vasya": {regDate:"20.10.2004",karma:0,subbed:false,voted:0,verified:true,city:"Москва",bio:"Байкер с 1999. Кожа — навсегда.",nickColor:"#ffaa00",avatarColor:"#330000",avatar:null,
    reviews:[{author:"HardRocker",type:"buy",pos:true,text:"ЛЕГЕНДА! Косуха пришла в идеале.",date:"01.03.2026"},{author:"BikerGirl",type:"buy",pos:true,text:"Опытный продаван.",date:"15.02.2026"}]},
  "Skinhead_Oi": {regDate:"14.02.2005",karma:0,subbed:false,voted:0,verified:false,city:"Питер",bio:"",nickColor:"#ffffff",avatarColor:"#000080",avatar:null,reviews:[]}
};

const productsDB = [
  {id:1,title:"Джинсы трубы JNCO (Ориг)",price:1800,seller:"SkaterBoy88",condition:"Б/У",isAuction:false,status:"available",city:"Москва",views:47,fav:5,isBundle:false,bundleItems:null,
   desc:"Легендарные широкие штаны, брал в 2004. Протерты низы от катания на доске (классика). Постираны, дырок нет.",
   comments:[{author:"EmoBoy_2007",text:"Бро, за 1500 отдашь? Завтра подъеду на ВДНХ.",date:"Сегодня в 14:22",img:null},{author:"SkaterBoy88",text:"За 1600 забирай.",date:"Сегодня в 15:00",img:null}]},
  {id:2,title:"Футболка Slipknot (Tribal S)",price:400,seller:"CoreyT_Fan",condition:"Б/У",isAuction:false,status:"available",city:"Москва",views:23,fav:2,isBundle:false,bundleItems:null,
   desc:"Футба с лого слипов, выцвела немного, но принт целый. Размер М, но сидит как оверсайз.",comments:[]},
  {id:3,title:"Скейтерские тапки Osiris D3",price:3500,seller:"ATAKAMA_SHOP",condition:"НОВЬЕ",isAuction:false,status:"available",city:"Москва",views:112,fav:18,isBundle:false,bundleItems:null,
   desc:"Официальный завоз от магазина. Нулевые тапки Osiris D3. Размеры от 40 до 44. Без торга.",
   comments:[{author:"PunkNotDead",text:"Ахренеть, откуда вы их достали новые?",date:"Вчера в 20:10",img:null}]},
  {id:4,title:"Ремень 3 ряда шипов",price:350,seller:"GothGirl90",condition:"ИДЕАЛ",isAuction:false,status:"reserved",city:"Питер",views:31,fav:4,isBundle:false,bundleItems:null,
   desc:"Кожаный ремень с шипами-пирамидками. Надевала 2 раза на рок-дискотеку. Все шипы на месте.",comments:[]},
  {id:5,title:"Худи с пентаграммой",price:1200,seller:"Satan666",condition:"Б/У",isAuction:false,status:"available",city:"Новосиб",views:58,fav:7,isBundle:false,bundleItems:null,
   desc:"Черный балахон, теплый. На спине огромная пентаграмма. Обмен на мерч Cradle of Filth приветствуется.",
   comments:[{author:"DarkLord",text:"Обмен на кассеты Бурзум интересует?",date:"01.03.2026",img:null}]},
  {id:6,title:"Косуха (Натуральная кожа)",price:8000,seller:"Biker_Vasya",condition:"ИДЕАЛ",isAuction:false,status:"sold",city:"Москва",views:204,fav:31,isBundle:false,bundleItems:null,
   desc:"Тяжелая байкерская косуха, толстая коровья кожа. Молнии YKK, все клепки на месте. Продаю со слезами.",comments:[]},
  {id:7,title:"Гриндерсы (10 колец)",price:4500,seller:"Skinhead_Oi",condition:"Б/У",isAuction:false,status:"available",city:"Питер",views:66,fav:9,isBundle:false,bundleItems:null,
   desc:"Классические говнодавы Grinders. Стальной стакан в носке. Разносил — мозолей не будет. Шнурки новые.",comments:[]},
  {id:8,title:"Медиатор Кипелова (с гига)",price:100,seller:"Satan666",condition:"Б/У",isAuction:true,status:"available",city:"Новосиб",views:89,fav:14,isBundle:false,bundleItems:null,
   currentBid:550,bidStep:50,
   bidHistory:[{user:"MetalHead",amount:200,time:"15:00"},{user:"IronFist",amount:350,time:"15:22"},{user:"RiffRaff",amount:550,time:"16:05"}],
   desc:"Поймал на концерте Арии! Продаю с аукциона — кто даст больше, того и трофей.",comments:[]},
  {id:9,title:"ЛОТ: Куртка + Футба + Ремень",price:2200,seller:"GothGirl90",condition:"Б/У",isAuction:false,status:"available",city:"Питер",views:19,fav:3,isBundle:true,
   bundleItems:["Джинсовая куртка с нашивками","Футболка HIM","Шипованный ремень"],
   desc:"Продаю пакетом, не разбиваю. Всё из одного гардероба. Размер S/M.",comments:[]}
];

/* ===== СОСТОЯНИЕ ===== */
let cartCounter = 0;
const favSet    = new Set();
let viewHistory = [];
const notifications = [
  {id:1,text:"💬 @EmoBoy_2007 ответил на твой лот",time:"5 мин назад",unread:true},
  {id:2,text:"🔥 Аукцион на медиатор заканчивается через 2 часа!",time:"1 час назад",unread:true},
  {id:3,text:"📦 Цена снизилась: Косуха теперь 7500 ₴",time:"Вчера",unread:true}
];
const upCooldowns = {};

/* ================================================================
   ШАГ 2: АВТОРИЗАЦИЯ (Supabase Auth)
================================================================ */

/* --- Вход --- */
async function tryLogin() {
  const nick = (document.getElementById('login-nick').value || '').trim();
  const pass = (document.getElementById('login-pass').value || '').trim();
  if (!nick) return showSystemMessage('Ошибка', 'Введи ник!');
  if (!pass) return showSystemMessage('Ошибка', 'Введи пароль!');

  /* Ищем email по нику в таблице users */
  try {
    const { data: profile, error: findErr } = await supabase
      .from('users')
      .select('email')
      .eq('username', nick)
      .single();

    if (findErr || !profile) {
      return showSystemMessage('Ошибка', `Пользователь <b>@${nick}</b> не найден. Зарегайся!`);
    }

    const { error } = await supabase.auth.signInWithPassword({
      email:    profile.email,
      password: pass
    });

    if (error) return showSystemMessage('Ошибка входа', error.message);
    showSystemMessage('Привет!', `Добро пожаловать, <b>@${nick}</b>!`);
  } catch (e) {
    showSystemMessage('Ошибка', 'Не удалось подключиться к серверу.');
  }
}

/* --- Регистрация --- */
async function tryRegister() {
  const nick  = (document.getElementById('reg-nick').value  || '').trim();
  const pass  = (document.getElementById('reg-pass').value  || '').trim();
  const email = (document.getElementById('reg-email') ? document.getElementById('reg-email').value : '').trim();

  if (!nick)  return showSystemMessage('Ошибка', 'Введи ник!');
  if (!pass)  return showSystemMessage('Ошибка', 'Введи пароль!');
  if (!email) return showSystemMessage('Ошибка', 'Введи email!');

  /* Загружаем аватар если есть */
  let avatarUrl = null;
  const avatarBox = document.getElementById('reg-avatar-box');
  const avatarFile = document.getElementById('reg-avatar-input')?.files?.[0];
  if (avatarFile) {
    avatarUrl = await uploadImage(avatarFile);
  }

  try {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: pass,
      options: { data: { username: nick } }
    });

    if (error) return showSystemMessage('Ошибка регистрации', error.message);

    /* Если нужно подтверждение email */
    if (data.user && !data.session) {
      return showSystemMessage('Почти готово!',
        `Проверь почту <b>${email}</b> и подтверди регистрацию. Потом войди.`);
    }

    /* Обновляем аватар если был загружен */
    if (avatarUrl && data.user) {
      await supabase.from('users').update({ avatar_url: avatarUrl }).eq('id', data.user.id);
    }

    closeModal();
    showSystemMessage('Готово!', `Аккаунт <b>@${nick}</b> создан! Теперь ты можешь торговать.`);
  } catch (e) {
    showSystemMessage('Ошибка', 'Не удалось создать аккаунт. Попробуй позже.');
  }
}

/* --- Выход --- */
async function logoutUser() {
  await supabase.auth.signOut();
  currentUser        = null;
  currentUserProfile = null;
  renderSidebarAuth();
}

/* ===== РЕНДЕР САЙДБАРА АВТОРИЗАЦИИ ===== */
function renderSidebarAuth() {
  const area = document.getElementById('sidebar-auth-area');
  if (currentUser) {
    const u = usersDB[currentUser.username] || {};
    const avatarHtml = u.avatar
      ? `<img src="${u.avatar}">`
      : `<span style="font-size:10px;color:#555;">НЕТ ФОТО</span>`;
    const borderStyle = `border:2px solid ${u.avatarColor||'#00aaff'}`;
    const nickStyle = `color:${u.nickColor||'#fff'}`;
    area.innerHTML = `
      <div class="sidebar-avatar-block" onclick="openEditProfileModal()">
        <div class="sidebar-avatar-img" style="${borderStyle}">${avatarHtml}</div>
        <div>
          <div class="sidebar-nick" style="${nickStyle}">@${currentUser.username}</div>
          <div style="font-size:11px;color:#555;margin-top:2px;">Нажми чтобы изменить</div>
        </div>
      </div>
      <button class="btn" style="width:100%;background:#1a0000;border-color:#550000;font-size:13px;padding:6px;" onclick="logoutUser()">[ ВЫЙТИ ]</button>
    `;
  } else {
    area.innerHTML = `
      <div class="guest-notice">⚠ Гостевой режим.<br>Зарегайся чтобы писать и торговать!</div>
      <div class="auth-block">
        Твой ник:<br><input type="text" id="login-nick" style="width:100%;margin:5px 0 10px;"><br>
        Пароль:<br><input type="password" id="login-pass" style="width:100%;margin:5px 0 15px;"><br>
        <button style="width:100%;" onclick="tryLogin()">Войти</button>
      </div>
      <button class="sidebar-reg-toggle" onclick="toggleRegForm()">[ + ] РЕГИСТРАЦИЯ</button>
      <div class="sidebar-reg-form" id="reg-form">
        <div style="font-size:12px;color:#666;margin-bottom:10px;">Новый на барахолке?</div>
        <div style="display:flex;gap:10px;align-items:flex-start;margin-bottom:10px;">
          <div class="reg-avatar-pick" id="reg-avatar-box" onclick="document.getElementById('reg-avatar-input').click()">
            <span id="reg-avatar-hint">ФОТО<br>ПРОФИЛЯ</span>
          </div>
          <div style="font-size:12px;color:#555;padding-top:4px;">Кликни на рамку чтобы загрузить аватар</div>
        </div>
        <input type="file" id="reg-avatar-input" accept="image/*" onchange="previewRegAvatar(this)">
        Ник:<br><input type="text" id="reg-nick" style="width:100%;margin:5px 0 10px;" placeholder="coolpunk666"><br>
        Email:<br><input type="text" id="reg-email" style="width:100%;margin:5px 0 10px;" placeholder="you@mail.com"><br>
        Пароль:<br><input type="password" id="reg-pass" style="width:100%;margin:5px 0 12px;" placeholder="••••••••"><br>
        <div id="hcaptcha-box" style="margin-bottom:10px;transform:scale(0.88);transform-origin:left;"></div>
        <button class="btn-confirm-blink" style="width:100%;" onclick="tryRegister()">ПОДТВЕРДИТЬ</button>
      </div>
    `;
  }
}

function toggleRegForm() {
  const f = document.getElementById('reg-form');
  if (f) f.classList.toggle('open');
}

function previewRegAvatar(input) {
  if (!input.files[0]) return;
  const r = new FileReader();
  r.onload = e => {
    const box = document.getElementById('reg-avatar-box');
    if (box) box.innerHTML = `<img src="${e.target.result}">`;
  };
  r.readAsDataURL(input.files[0]);
}

/* ================================================================
   ШАГ 3: ЗАГРУЗКА ИЗОБРАЖЕНИЙ (Supabase Storage)
================================================================ */

/**
 * Загружает файл в Cloudinary через unsigned preset.
 * Cloudinary автоматически оптимизирует и сжимает изображение.
 * @param {File} file
 * @returns {Promise<string|null>} — публичный URL или null при ошибке
 */
async function uploadImage(file) {
  try {
    const formData = new FormData();
    formData.append('file',           file);
    formData.append('upload_preset',  CLOUDINARY_UPLOAD_PRESET);
    formData.append('folder',         'atakama');
    /* Автоматическое качество + конвертация в WebP для экономии трафика */
    formData.append('quality',        'auto');
    formData.append('fetch_format',   'auto');

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: 'POST', body: formData }
    );

    if (!res.ok) {
      console.error('Cloudinary upload failed:', res.status, await res.text());
      return null;
    }

    const data = await res.json();
    /* secure_url — всегда https */
    return data.secure_url || null;
  } catch (e) {
    console.error('uploadImage (Cloudinary) exception:', e);
    return null;
  }
}

/* ================================================================
   ШАГ 3 / СОЗДАНИЕ ОБЪЯВЛЕНИЯ — сохраняет в Supabase
================================================================ */

function tryCreateListing() {
  if (!currentUser) return showSystemMessage('Гостевой режим', 'Зарегайся чтобы продавать свой шмот!');
  openCreateListingModal();
}

const clothingCategories = [
  'Выбери тип одежды...','Футболки / Мерч','Штаны / Джинсы-трубы',
  'Обувь (Скейт / Гриндерсы / Мартинсы)','Кожанки / Косухи','Худи / Толстовки',
  'Ремни / Аксессуары','Нашивки / Патчи','Пакетный лот (несколько вещей)','Другое'
];

function openCreateListingModal() {
  const catOptions = clothingCategories.map((c,i)=>`<option value="${c}" ${i===0?'disabled selected':''}>${c}</option>`).join('');
  openModal('Запостить свой шмот', `
    <label style="color:#00aaff;font-weight:bold;">Тип одежды (каталог):</label>
    <select id="cl-cat" style="width:100%;margin:5px 0 12px;">${catOptions}</select>
    <label style="color:#00aaff;font-weight:bold;">Название товара:</label>
    <input type="text" id="cl-title" placeholder="Кеды Vans" style="width:100%;margin:5px 0 12px;">
    <div style="display:flex;gap:20px;margin-bottom:10px;flex-wrap:wrap;">
      <label style="color:#ff00ff;cursor:pointer;"><input type="checkbox" id="ia-cb" onchange="toggleAInput()"> <b>Продать на АУКЦИОНЕ</b></label>
      <label style="color:#ffaa00;cursor:pointer;"><input type="checkbox" id="ib-cb" onchange="document.getElementById('bf').style.display=this.checked?'block':'none'"> <b>Пакетная продажа (ЛОТ)</b></label>
    </div>
    <div id="bf" style="display:none;margin-bottom:12px;">
      <label style="color:#ffaa00;font-weight:bold;">Состав лота (каждый предмет с новой строки):</label>
      <textarea id="cl-bundle" rows="3" style="width:100%;margin-top:5px;" placeholder="Куртка&#10;Футболка&#10;Ремень"></textarea>
    </div>
    <div style="display:flex;gap:12px;margin:0 0 12px;flex-wrap:wrap;">
      <div style="flex:1;">
        <label style="color:#00aaff;font-weight:bold;" id="pl">Фикс. цена (₴):</label>
        <input type="number" id="cl-price" placeholder="1500" style="width:100%;margin-top:5px;">
      </div>
      <div style="flex:1;">
        <label style="color:#00aaff;font-weight:bold;">Состояние:</label>
        <select id="cl-cond" style="width:100%;margin-top:5px;"><option>НОВЬЕ</option><option>ИДЕАЛ</option><option>Б/У</option></select>
      </div>
      <div style="flex:1;">
        <label style="color:#00aaff;font-weight:bold;">Город:</label>
        <input type="text" id="cl-city" placeholder="Введи город..." style="width:100%;margin-top:5px;">
      </div>
    </div>
    <label style="color:#00aaff;font-weight:bold;">Фото (до 5 штук!):</label>
    <label class="file-upload-label" for="create-file-input">📁 ВЫБРАТЬ ФОТО С КОМПА</label>
    <input type="file" id="create-file-input" multiple accept="image/*" onchange="previewImages(this)">
    <div id="photo-preview-container" class="preview-container"></div>
    <div id="photo-preview-text" style="color:#888;font-size:13px;margin-bottom:12px;">Выбрано файлов: 0</div>
    <label style="color:#00aaff;font-weight:bold;">Описание:</label>
    <textarea id="cl-desc" rows="4" style="width:100%;margin-top:5px;" placeholder="Б/У, размер 43..."></textarea>
    <label style="color:#00aaff;font-weight:bold;margin-top:12px;display:block;">Теги (через пробел, начинай с #):</label>
    <input type="text" id="listing-tags" placeholder="#punk #y2k #vintage" style="width:100%;margin-top:5px;">
    <div style="margin-top:5px;display:flex;flex-wrap:wrap;gap:4px;" id="tag-preview">
      ${allTags.map(t=>`<span class="tag" onclick="toggleListingTag('${t}',this)">${t}</span>`).join('')}
    </div>
  `, `
    <button class="btn" style="background:#222;" onclick="closeModal()">Отмена</button>
    <button class="btn" style="background:#000066;border-color:#ff0000;" onclick="submitCreateListing()">Запостить тему</button>
  `);
}

async function submitCreateListing() {
  const title    = (document.getElementById('cl-title')?.value || '').trim();
  const priceRaw = document.getElementById('cl-price')?.value;
  const cond     = document.getElementById('cl-cond')?.value || 'Б/У';
  const city     = (document.getElementById('cl-city')?.value || '').trim();
  const desc     = (document.getElementById('cl-desc')?.value || '').trim();
  const isAuct   = document.getElementById('ia-cb')?.checked || false;

  if (!title)    return showSystemMessage('Ошибка', 'Введи название товара!');
  if (!priceRaw) return showSystemMessage('Ошибка', 'Введи цену!');

  const price = parseFloat(priceRaw);

  /* ШАГ 3: Загружаем фото в Storage */
  const fileInput = document.getElementById('create-file-input');
  const files     = fileInput ? Array.from(fileInput.files) : [];
  showSystemMessage('Загрузка...', 'Публикуем твой шмот... подожди немного.');

  let imageUrls = [];
  for (const file of files.slice(0, 5)) {
    const url = await uploadImage(file);
    if (url) imageUrls.push(url);
  }

  try {
    /* ШАГ 4: INSERT товара в таблицу products */
    const { data: product, error: prodErr } = await supabase
      .from('products')
      .insert({
        title,
        price,
        seller_id:   currentUser.id,
        condition:   cond,
        status:      'active',
        city,
        description: desc,
        is_auction:  isAuct,
        current_bid: isAuct ? price : null
      })
      .select()
      .single();

    if (prodErr) {
      console.error(prodErr);
      return showSystemMessage('Ошибка', 'Не удалось создать объявление: ' + prodErr.message);
    }

    /* Сохраняем изображения в product_images */
    if (imageUrls.length > 0) {
      const imgRows = imageUrls.map((url, i) => ({
        product_id: product.id,
        image_url:  url,
        sort_order: i
      }));
      await supabase.from('product_images').insert(imgRows);
    }

    /* Добавляем в локальный массив для немедленного отображения */
    const localProduct = {
      id:         product.id,
      title,
      price,
      seller:     currentUser.username,
      condition:  cond,
      isAuction:  isAuct,
      status:     'available',
      city,
      views:      0,
      fav:        0,
      isBundle:   false,
      bundleItems: null,
      desc,
      comments:   [],
      imageUrls
    };
    productsDB.unshift(localProduct);
    addActivityEvent({type:'new', user:currentUser.username, pid:product.id, text:'выставил(а)'});
    closeModal();
    applyFilters();
    showSystemMessage('Готово!', `Объявление <b>"${title}"</b> опубликовано!`);
  } catch (e) {
    showSystemMessage('Ошибка', 'Что-то пошло не так. Попробуй ещё раз.');
  }
}

function toggleListingTag(tag, el) {
  el.classList.toggle('active-tag');
  const input = document.getElementById('listing-tags');
  if (!input) return;
  let tags = input.value.split(' ').map(t=>t.trim()).filter(Boolean);
  if (el.classList.contains('active-tag')) {
    if (!tags.includes(tag)) tags.push(tag);
  } else {
    tags = tags.filter(t=>t!==tag);
  }
  input.value = tags.join(' ');
}

function toggleAInput() {
  const cb = document.getElementById('ia-cb').checked;
  const pl = document.getElementById('pl');
  pl.innerText = cb ? 'Старт торгов (₴):' : 'Фикс. цена (₴):';
  pl.style.color = cb ? '#ff00ff' : '#00aaff';
}

function previewImages(input) {
  const c = document.getElementById('photo-preview-container');
  const t = document.getElementById('photo-preview-text');
  c.innerHTML = '';
  if (input.files.length > 5) { input.value=''; t.innerText="ОШИБКА: MAX 5 ФОТО!"; t.style.color="#ff0000"; return; }
  t.innerText = `Выбрано: ${input.files.length} из 5`; t.style.color="#00ff00";
  Array.from(input.files).forEach(f => {
    const r = new FileReader();
    r.onload = e => { const b=document.createElement('div'); b.className='preview-box'; b.innerHTML=`<img src="${e.target.result}">`; c.appendChild(b); };
    r.readAsDataURL(f);
  });
}

/* ================================================================
   ШАГ 4: ЗАГРУЗКА ДОСКИ ИЗ SUPABASE
================================================================ */

/**
 * Загружает товары из Supabase с фильтрами и сортировкой.
 * При ошибке — работает с локальным productsDB как фоллбэк.
 */
async function loadProductsFromDB(filters = {}) {
  try {
    let query = supabase
      .from('products')
      .select(`
        *,
        users!seller_id ( username, avatar_url, city ),
        product_images ( image_url, sort_order )
      `);

    if (filters.status)   query = query.eq('status', filters.status);
    else                  query = query.neq('status', 'deleted');

    if (filters.condition) query = query.eq('condition', filters.condition);
    if (filters.city)      query = query.ilike('city', `%${filters.city}%`);
    if (filters.pMin)      query = query.gte('price', filters.pMin);
    if (filters.pMax)      query = query.lte('price', filters.pMax);
    if (filters.search)    query = query.ilike('title', `%${filters.search}%`);
    if (filters.isAuction) query = query.eq('is_auction', true);

    if (filters.sort === 'price_asc')  query = query.order('price',      { ascending: true  });
    else if (filters.sort === 'price_desc') query = query.order('price', { ascending: false });
    else if (filters.sort === 'views') query = query.order('views',      { ascending: false });
    else                               query = query.order('created_at', { ascending: false });

    const { data, error } = await query;
    if (error) throw error;

    /* Нормализуем под формат productsDB для совместимости */
    return data.map(p => ({
      id:          p.id,
      title:       p.title,
      price:       p.price,
      seller:      p.users?.username || 'Неизвестно',
      condition:   p.condition,
      isAuction:   p.is_auction,
      status:      p.status === 'active' ? 'available' : p.status,
      city:        p.city || '',
      views:       p.views || 0,
      fav:         0,
      isBundle:    false,
      bundleItems: null,
      desc:        p.description || '',
      comments:    [],
      currentBid:  p.current_bid,
      bidStep:     50,
      bidHistory:  [],
      imageUrls:   (p.product_images || [])
                    .sort((a,b) => a.sort_order - b.sort_order)
                    .map(i => i.image_url)
    }));
  } catch (e) {
    /* Фоллбэк на локальные данные */
    console.warn('Supabase недоступен, используем локальные данные:', e.message);
    return null;
  }
}

/* ================================================================
   ШАГ 4: ЗАГРУЗКА ДЕТАЛЬНОЙ СТРАНИЦЫ ИЗ SUPABASE
================================================================ */

async function loadProductByIdFromDB(id) {
  try {
    /* Числовой ID — локальные данные */
    if (typeof id === 'number') return null;

    const { data: p, error } = await supabase
      .from('products')
      .select(`
        *,
        users!seller_id ( username, avatar_url, city, karma ),
        product_images ( image_url, sort_order ),
        comments (
          id, text, created_at,
          users!author_id ( username, avatar_url )
        )
      `)
      .eq('id', id)
      .single();

    if (error) throw error;

    /* Инкрементируем просмотры */
    await supabase.from('products').update({ views: (p.views || 0) + 1 }).eq('id', id);

    return {
      id:          p.id,
      title:       p.title,
      price:       p.price,
      seller:      p.users?.username || 'Неизвестно',
      condition:   p.condition,
      isAuction:   p.is_auction,
      status:      p.status === 'active' ? 'available' : p.status,
      city:        p.city || '',
      views:       (p.views || 0) + 1,
      fav:         0,
      isBundle:    false,
      bundleItems: null,
      desc:        p.description || '',
      currentBid:  p.current_bid,
      bidStep:     50,
      bidHistory:  [],
      imageUrls:   (p.product_images || [])
                    .sort((a,b) => a.sort_order - b.sort_order)
                    .map(i => i.image_url),
      comments:    (p.comments || []).map(c => ({
        author: c.users?.username || 'Аноним',
        text:   c.text,
        date:   new Date(c.created_at).toLocaleDateString('ru'),
        img:    null
      }))
    };
  } catch (e) {
    console.warn('loadProductByIdFromDB error:', e.message);
    return null;
  }
}

/* ================================================================
   ШАГ 5: НОВА ПОШТА — поиск городов и отделений
================================================================ */

async function novaPoshtaGetCities(cityName) {
  try {
    const res = await fetch('https://api.novaposhta.ua/v2.0/json/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        apiKey:           NOVA_POSHTA_KEY,
        modelName:        'Address',
        calledMethod:     'getCities',
        methodProperties: { FindByString: cityName, Limit: 10 }
      })
    });
    const json = await res.json();
    return json.success ? json.data : [];
  } catch (e) {
    console.error('Nova Poshta getCities error:', e);
    return [];
  }
}

async function novaPoshtaGetWarehouses(cityRef) {
  try {
    const res = await fetch('https://api.novaposhta.ua/v2.0/json/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        apiKey:           NOVA_POSHTA_KEY,
        modelName:        'AddressGeneral',
        calledMethod:     'getWarehouses',
        methodProperties: { CityRef: cityRef, Limit: 50 }
      })
    });
    const json = await res.json();
    return json.success ? json.data : [];
  } catch (e) {
    console.error('Nova Poshta getWarehouses error:', e);
    return [];
  }
}

/**
 * Показывает модальное окно корзины с выбором отделения Новой Почты.
 */
function viewCart() {
  if (!cartCounter) return showSystemMessage('Корзина', 'Пусто! Выбери шмот на доске.');

  openModal('📦 ОФОРМЛЕНИЕ ДОСТАВКИ', `
    <p style="color:#ccc;">У тебя ${cartCounter} вещей. Выбери отделение Новой Почты:</p>
    <label style="color:#00aaff;font-weight:bold;">Город (Украина):</label>
    <input type="text" id="np-city-input" placeholder="Например: Київ" style="width:100%;margin:5px 0 8px;"
      oninput="searchNpCities(this.value)">
    <div id="np-cities-list" style="background:#01010a;border:1px solid #000044;max-height:150px;overflow-y:auto;display:none;"></div>
    <div id="np-warehouses-block" style="display:none;margin-top:12px;">
      <label style="color:#00aaff;font-weight:bold;">Отделение:</label>
      <select id="np-warehouse-sel" style="width:100%;margin-top:5px;"></select>
    </div>
  `, `
    <button class="btn" style="background:#222;" onclick="closeModal()">Отмена</button>
    <button class="btn" style="background:#003300;border-color:#00ff00;" onclick="confirmCartOrder()">✓ ПОДТВЕРДИТЬ ЗАКАЗ</button>
  `);
}

let _npCityDebounce = null;
function searchNpCities(val) {
  clearTimeout(_npCityDebounce);
  if (!val || val.length < 2) { document.getElementById('np-cities-list').style.display='none'; return; }
  _npCityDebounce = setTimeout(async () => {
    const cities = await novaPoshtaGetCities(val);
    const list   = document.getElementById('np-cities-list');
    if (!list) return;
    if (!cities.length) { list.innerHTML='<div style="padding:8px;color:#555;font-size:13px;">Городов не найдено</div>'; list.style.display='block'; return; }
    list.innerHTML = cities.map(c =>
      `<div style="padding:8px 12px;cursor:pointer;font-size:13px;color:#ccc;border-bottom:1px dashed #000033;"
        onmouseover="this.style.background='#000044'" onmouseout="this.style.background=''"
        onclick="selectNpCity('${c.Ref}','${c.Description}')">
        ${c.Description} (${c.AreaDescription || ''})
      </div>`
    ).join('');
    list.style.display = 'block';
  }, 400);
}

async function selectNpCity(ref, name) {
  const input = document.getElementById('np-city-input');
  if (input) input.value = name;
  document.getElementById('np-cities-list').style.display = 'none';

  const warehouses = await novaPoshtaGetWarehouses(ref);
  const block = document.getElementById('np-warehouses-block');
  const sel   = document.getElementById('np-warehouse-sel');
  if (!block || !sel) return;

  if (!warehouses.length) { block.style.display='none'; return; }
  sel.innerHTML = warehouses.map(w =>
    `<option value="${w.Ref}">${w.Description}</option>`
  ).join('');
  block.style.display = 'block';
}

function confirmCartOrder() {
  const city = document.getElementById('np-city-input')?.value || '';
  const sel  = document.getElementById('np-warehouse-sel');
  const wh   = sel?.options[sel.selectedIndex]?.text || '';
  closeModal();
  showSystemMessage('Заказ оформлен!',
    `Отправим на отделение:<br><b style="color:#00aaff;">${city}, ${wh}</b><br><br>Продавец получит уведомление в Telegram.`);
  sendTelegramNotification(`🛒 НОВЫЙ ЗАКАЗ!\n\nПокупатель: @${currentUser?.username || 'гость'}\nОтделение НП: ${city}, ${wh}\nТоваров: ${cartCounter}`);
  cartCounter = 0;
  document.getElementById('cart-count').innerText = '0';
}

/* ================================================================
   ШАГ 5: TELEGRAM УВЕДОМЛЕНИЯ
================================================================ */

/**
 * Отправляет уведомление в Telegram продавцу / администратору.
 * @param {string} message
 */
async function sendTelegramNotification(message) {
  if (!TELEGRAM_BOT_TOKEN || TELEGRAM_BOT_TOKEN.includes('ТВОЙ')) return;
  try {
    await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id:    TELEGRAM_CHAT_ID,
        text:       message,
        parse_mode: 'HTML'
      })
    });
  } catch (e) {
    console.warn('Telegram notification failed:', e.message);
  }
}

/* ================================================================
   РЕДАКТИРОВАНИЕ ПРОФИЛЯ
================================================================ */
const nickColors   = ['#ffffff','#ff4444','#ff9900','#ffff00','#00ff00','#00ffff','#00aaff','#aa44ff','#ff00ff','#ff8888'];
const borderColors = ['#00aaff','#ff0000','#00ff00','#ff00ff','#ffaa00','#ffffff','#00ffff','#555555','#aa44ff','#ff4444'];

function openEditProfileModal() {
  if (!currentUser) return;
  const u = usersDB[currentUser.username] || {};
  const avatarSrc = u.avatar || null;

  const nickColorSwatches = nickColors.map(c =>
    `<div class="color-swatch${u.nickColor===c?' active':''}" style="background:${c};" onclick="setNickColor('${c}')" title="${c}"></div>`
  ).join('');
  const borderColorSwatches = borderColors.map(c =>
    `<div class="color-swatch${u.avatarColor===c?' active':''}" style="background:${c};" onclick="setAvatarColor('${c}')" title="${c}"></div>`
  ).join('');

  openModal('⚙ МОЙ ПРОФИЛЬ', `
    <div class="edit-profile-avatar" id="edit-avatar-box" onclick="document.getElementById('edit-avatar-input').click()">
      ${avatarSrc ? `<img src="${avatarSrc}" id="edit-avatar-preview">` : `<span style="color:#444;font-size:13px;text-align:center;">НАЖМИ<br>ЗАГРУЗИТЬ ФОТО</span>`}
    </div>
    <input type="file" id="edit-avatar-input" accept="image/*" onchange="previewEditAvatar(this)">
    <div style="margin-bottom:12px;">
      <label style="color:#00aaff;font-weight:bold;">Ник:</label><br>
      <input type="text" id="edit-nick" value="${currentUser.username}" style="width:100%;margin-top:5px;">
    </div>
    <div style="margin-bottom:12px;">
      <label style="color:#00aaff;font-weight:bold;">Цвет ника:</label>
      <div class="color-swatches" id="nick-color-swatches">${nickColorSwatches}</div>
      <div style="margin-top:5px;font-size:13px;color:#666;">Предпросмотр: <span id="nick-preview" style="font-weight:bold;color:${u.nickColor||'#fff'};">@${currentUser.username}</span></div>
    </div>
    <div style="margin-bottom:12px;">
      <label style="color:#00aaff;font-weight:bold;">Цвет рамки аватара:</label>
      <div class="color-swatches" id="border-color-swatches">${borderColorSwatches}</div>
    </div>
    <div style="margin-bottom:12px;">
      <label style="color:#00aaff;font-weight:bold;">Город:</label><br>
      <input type="text" id="edit-city" value="${u.city||''}" style="width:100%;margin-top:5px;" placeholder="Киев">
    </div>
    <div style="margin-bottom:5px;">
      <label style="color:#00aaff;font-weight:bold;">Био (пару слов о себе):</label><br>
      <textarea id="edit-bio" rows="3" style="width:100%;margin-top:5px;" placeholder="Скейтер с 2002, торгую честно...">${u.bio||''}</textarea>
    </div>
  `, `
    <button class="btn" style="background:#222;" onclick="closeModal()">Отмена</button>
    <button class="btn" style="background:#003300;border-color:#00ff00;" onclick="saveEditProfile()">СОХРАНИТЬ</button>
  `);
}

function previewEditAvatar(input) {
  if (!input.files[0]) return;
  const r = new FileReader();
  r.onload = e => {
    const box = document.getElementById('edit-avatar-box');
    if (box) box.innerHTML = `<img src="${e.target.result}" id="edit-avatar-preview">`;
    box.dataset.newAvatar = e.target.result;
    box.dataset.newAvatarFile = 'pending';
  };
  r.readAsDataURL(input.files[0]);
}

function setNickColor(color) {
  const u = usersDB[currentUser.username];
  if (u) u.nickColor = color;
  document.querySelectorAll('#nick-color-swatches .color-swatch').forEach(s => {
    s.classList.toggle('active', s.title === color);
  });
  const prev = document.getElementById('nick-preview');
  const nickInput = document.getElementById('edit-nick');
  if (prev) { prev.style.color = color; prev.textContent = '@' + (nickInput?nickInput.value:currentUser.username); }
}

function setAvatarColor(color) {
  const u = usersDB[currentUser.username];
  if (u) u.avatarColor = color;
  document.querySelectorAll('#border-color-swatches .color-swatch').forEach(s => {
    s.classList.toggle('active', s.title === color);
  });
}

async function saveEditProfile() {
  if (!currentUser) return;
  const u = usersDB[currentUser.username] || {};
  const newNick = (document.getElementById('edit-nick').value||'').trim() || currentUser.username;
  u.city = (document.getElementById('edit-city').value||'').trim();
  u.bio  = (document.getElementById('edit-bio').value||'').trim();
  const box = document.getElementById('edit-avatar-box');

  /* Загружаем новый аватар в Storage если выбран */
  let newAvatarUrl = null;
  const avatarInput = document.getElementById('edit-avatar-input');
  if (avatarInput?.files?.[0]) {
    newAvatarUrl = await uploadImage(avatarInput.files[0]);
    if (newAvatarUrl) u.avatar = newAvatarUrl;
  } else if (box && box.dataset.newAvatar) {
    u.avatar = box.dataset.newAvatar;
  }

  /* Сохраняем в Supabase если авторизованы */
  if (currentUser.id) {
    const updates = { city: u.city, bio: u.bio };
    if (newAvatarUrl) updates.avatar_url = newAvatarUrl;
    await supabase.from('users').update(updates).eq('id', currentUser.id);
  }

  if (newNick !== currentUser.username && !usersDB[newNick]) {
    usersDB[newNick] = {...u};
    delete usersDB[currentUser.username];
    currentUser.username = newNick;
  }
  closeModal();
  renderSidebarAuth();
  showSystemMessage('Сохранено', 'Профиль обновлён!');
}

/* ===== НАВИГАЦИЯ ===== */
function switchView(id) {
  ['board-view','detail-view','profile-view'].forEach(v => {
    document.getElementById(v).style.display = 'none';
  });
  document.getElementById(id).style.display = id === 'board-view' ? 'block' : 'flex';
  window.scrollTo(0,0);
}
function goBackToBoard() { switchView('board-view'); }

/* ===== ГОРОД (DROPDOWN) ===== */
function showCityDropdown() {
  const val = document.getElementById('fc-city').value.toLowerCase();
  const dd  = document.getElementById('city-dropdown');
  let hasVisible = false;
  dd.querySelectorAll('.city-option').forEach(opt => {
    const match = opt.textContent.toLowerCase().includes(val) || val === '';
    opt.style.display = match ? 'block' : 'none';
    if (match) hasVisible = true;
  });
  dd.classList.toggle('open', hasVisible);
  applyFilters();
}
function hideCityDropdown() {
  setTimeout(() => document.getElementById('city-dropdown').classList.remove('open'), 150);
}
function selectCity(city) {
  document.getElementById('fc-city').value = city;
  document.getElementById('city-dropdown').classList.remove('open');
  applyFilters();
}

/* ================================================================
   ШАГ 4: ФИЛЬТРЫ — запрашиваем Supabase, фоллбэк на локальные данные
================================================================ */
let _filterDebounce = null;

function applyFilters() {
  clearTimeout(_filterDebounce);
  _filterDebounce = setTimeout(_applyFiltersAsync, 300);
}

async function _applyFiltersAsync() {
  const q    = (document.getElementById('search-input').value||'').toLowerCase().trim();
  const pMin = parseFloat(document.getElementById('fp-min').value)||0;
  const pMax = parseFloat(document.getElementById('fp-max').value)||Infinity;
  const cond = document.getElementById('fc-cond').value;
  const city = (document.getElementById('fc-city').value||'').trim();
  const sort = document.getElementById('sort-sel').value;

  /* Пробуем загрузить из Supabase */
  const filters = {
    search:    q,
    pMin:      pMin > 0   ? pMin : null,
    pMax:      pMax < Infinity ? pMax : null,
    condition: cond || null,
    city:      city || null,
    sort
  };

  const remoteList = await loadProductsFromDB(filters);

  if (remoteList) {
    /* Обновляем productsDB из удалённых данных */
    remoteList.forEach(rp => {
      const idx = productsDB.findIndex(lp => lp.id === rp.id);
      if (idx >= 0) {
        productsDB[idx] = { ...productsDB[idx], ...rp };
      } else {
        productsDB.push(rp);
      }
    });
    renderBoard(remoteList);
    return;
  }

  /* === Фоллбэк: фильтруем локально === */
  const isTagSearch  = q.startsWith('#');
  const tagKeyword   = isTagSearch ? q.replace('#','') : null;

  let list = productsDB.filter(p => {
    const ep = p.isAuction ? p.currentBid : p.price;
    if (isTagSearch) {
      if (tagKeyword && !(p.tags||[]).some(t=>t.toLowerCase().includes(tagKeyword))) return false;
    } else {
      if (q && !p.title.toLowerCase().includes(q) && !p.seller.toLowerCase().includes(q) && !(p.desc||'').toLowerCase().includes(q)) return false;
    }
    if (ep < pMin || ep > pMax) return false;
    if (cond && p.condition !== cond) return false;
    if (city && !p.city.toLowerCase().includes(city.toLowerCase())) return false;
    return true;
  });

  if (sort === 'price_asc')  list.sort((a,b)=>(a.isAuction?a.currentBid:a.price)-(b.isAuction?b.currentBid:b.price));
  if (sort === 'price_desc') list.sort((a,b)=>(b.isAuction?b.currentBid:b.price)-(a.isAuction?a.currentBid:a.price));
  if (sort === 'views')      list.sort((a,b)=>b.views-a.views);

  renderBoard(list);
}

function resetFilters() {
  document.getElementById('search-input').value='';
  document.getElementById('fp-min').value='';
  document.getElementById('fp-max').value='';
  document.getElementById('fc-cond').value='';
  document.getElementById('fc-city').value='';
  document.getElementById('sort-sel').value='new';
  applyFilters();
  goBackToBoard();
}

function filterByAuction() {
  goBackToBoard();
  renderBoard(productsDB.filter(p=>p.isAuction));
}

/* ===== РЕНДЕР ДОСКИ ===== */
function _renderBoardBase(list) {
  if (!list) list = productsDB;
  const grid = document.getElementById('products-grid');
  grid.innerHTML = '';
  document.getElementById('found-count').innerText = list.length;

  list.forEach(p => {
    const sold  = p.status === 'sold';
    const isFav = favSet.has(p.id);
    const u     = usersDB[p.seller];

    let badge = `<span class="badge ${p.condition==='НОВЬЕ'?'badge-new':p.condition==='ИДЕАЛ'?'badge-ideal':'badge-used'}">${p.condition}</span>`;
    if (p.isAuction) badge = `<span class="badge badge-auction">АУКЦИОН</span>`;

    const bundleMark = p.isBundle ? `<span style="color:#ffaa00;font-size:11px;border:1px solid #ffaa00;padding:1px 4px;font-family:Impact;">ЛОТ</span> ` : '';
    const verMark    = u && u.verified ? `<span class="verified-badge">✔ ПРОВЕРЕН(-А)</span>` : '';
    const soldOverlay = sold ? `<div class="sold-overlay"><div class="sold-overlay-text">ПРОДАНО</div></div>` : '';

    /* Показываем первое фото если есть */
    const imgHtml = p.imageUrls && p.imageUrls[0]
      ? `<img src="${p.imageUrls[0]}" style="width:100%;height:100%;object-fit:cover;">`
      : '[ФОТО ТОВАРА]';

    const card = document.createElement('div');
    card.className = 'product-card' + (sold ? ' sold-card' : '');
    if (!sold) card.onclick = () => openProductPage(p.id);
    if (p.seller === 'ATAKAMA_SHOP') card.style.borderColor = '#ff0000';

    card.innerHTML = `
      ${soldOverlay}${badge}
      <div class="product-img">${imgHtml}</div>
      <div class="product-title">${bundleMark}${p.title}</div>
      <div class="product-seller">@<span onclick="event.stopPropagation();openProfile('${p.seller}')">${p.seller}</span>${verMark}</div>
      <div class="product-price">${p.isAuction ? 'СТАВКА: '+p.currentBid : p.price} ₴</div>
      <div class="card-stats">
        <span>👁 ${p.views}</span>
        <span class="fav-icon${isFav?' active':''}" onclick="event.stopPropagation();toggleFav(${typeof p.id==='number'?p.id:'"'+p.id+'"'})">♥ ${p.fav}</span>
      </div>
    `;
    grid.appendChild(card);
  });
  renderHistoryBar();
}

/* ================================================================
   ШАГ 4: ДЕТАЛЬНАЯ СТРАНИЦА — загружаем из Supabase
================================================================ */

async function _openProductPageBase(id) {
  /* Пробуем загрузить из Supabase (для UUID-шных id) */
  let p = typeof id !== 'number' ? await loadProductByIdFromDB(id) : null;

  /* Фоллбэк на локальные данные */
  if (!p) p = productsDB.find(x => x.id === id);
  if (!p) return;

  /* Обновляем просмотры в локальном массиве */
  if (typeof id === 'number') {
    p.views++;
    const local = productsDB.find(x=>x.id===id);
    if (local) local.views = p.views;
  }

  if (!viewHistory.find(x=>x.id===id)) {
    viewHistory.unshift(p);
    if (viewHistory.length>8) viewHistory.pop();
  }
  switchView('detail-view');

  const u     = usersDB[p.seller];
  const isFav = favSet.has(p.id);

  let commHtml = !p.comments || p.comments.length === 0
    ? `<p style="color:#888;">Пока никто не оставил комментов. Будь первым!</p>`
    : p.comments.map(c => `
        <div class="comment-item">
          <div class="comment-author"><span style="cursor:pointer;color:#00aaff;" onclick="openProfile('${sanitize(c.author)}')">@${sanitize(c.author)}</span><span class="comment-date">${sanitize(c.date)}</span></div>
          ${sanitize(c.text)}
          ${c.img ? `<img src="${sanitize(c.img)}" class="comment-img-attach">` : ''}
        </div>`).join('');

  const bundleHtml = p.isBundle && p.bundleItems ? `
    <div class="bundle-block">
      <b style="color:#ffaa00;font-family:Impact;font-size:20px;letter-spacing:1px;">📦 ПАКЕТНАЯ ПРОДАЖА:</b>
      <ul style="color:#ccc;margin:8px 0 0;padding-left:20px;">
        ${p.bundleItems.map(i=>`<li style="margin-bottom:4px;">${i}</li>`).join('')}
      </ul>
      <p style="color:#888;font-size:13px;margin:6px 0 0;">Продаётся только лотом. Без разбивки.</p>
    </div>` : '';

  /* Галерея фото */
  const mainImgHtml = p.imageUrls && p.imageUrls[0]
    ? `<img src="${p.imageUrls[0]}" style="width:100%;height:100%;object-fit:cover;" id="detail-main-img">`
    : '[ОСНОВНОЕ ФОТО]';
  const thumbsHtml = (p.imageUrls && p.imageUrls.length > 1
    ? p.imageUrls.slice(1,5).map(url =>
        `<div class="detail-thumb" onclick="document.getElementById('detail-main-img').src='${url}'">
           <img src="${url}" style="width:100%;height:100%;object-fit:cover;">
         </div>`)
    : ['[ФОТО 2]','[ФОТО 3]','[ФОТО 4]','[ФОТО 5]'].map(t=>`<div class="detail-thumb">${t}</div>`)
  ).join('');

  let actionHtml = '';
  if (p.isAuction) {
    const bhRows = (p.bidHistory||[]).map((b,i,arr) => {
      const lead = i === arr.length - 1;
      return `<div class="bid-row"><span class="${lead?'bid-winner':''}">${lead?'👑 ':''} @${b.user}</span><span style="color:#666;font-size:13px;">${b.time}</span><span class="bid-price">${b.amount} ₴</span></div>`;
    }).join('');
    actionHtml = `
      <div class="auction-block">
        <h4>🔥 АУКЦИОН ИДЕТ! 🔥</h4>
        <div style="font-size:19px;margin-bottom:12px;">Текущая ставка: <span style="color:#00ff00;font-family:Impact;font-size:30px;">${p.currentBid}</span> ₴</div>
        <label style="color:#00aaff;">Твоя ставка (мин. шаг ${p.bidStep} ₴):</label><br>
        <input type="number" id="bid-input" value="${(p.currentBid||0)+(p.bidStep||50)}" style="font-size:22px;font-weight:bold;width:140px;color:#ff00ff;border-color:#ff00ff;margin-bottom:10px;">
        <br><button class="btn" style="background:#ff00ff;border-color:#ff0000;padding:10px 18px;font-size:18px;" onclick="placeBid(${typeof p.id==='number'?p.id:'"'+p.id+'"'})">СДЕЛАТЬ СТАВКУ</button>
        <div style="margin-top:8px;color:#aaa;font-size:13px;">Конец торгов: Завтра в 23:59 (Антиснайпер включен)</div>
        ${bhRows ? `<div class="bid-history"><h5>📋 ИСТОРИЯ СТАВОК:</h5>${bhRows}</div>` : ''}
      </div>`;
  } else {
    const idStr    = typeof p.id === 'number' ? p.id : `'${p.id}'`;
    const soldBtn  = `<button class="btn" style="background:#111;border-color:#555;opacity:.5;cursor:not-allowed;flex:2;">ПРОДАНО</button>`;
    const buyBtn   = `<button class="btn" style="background:#330000;border-color:#ff0000;flex:2;" onclick="addToCart('${p.title}')">В КОРЗИНУ / КУПИТЬ</button>`;
    const lsBtn    = p.seller !== 'ATAKAMA_SHOP' ? `<button class="btn" style="background:#001144;border-color:#0055ff;flex:1;" onclick="openPmModal('${p.seller}','${p.title}')">НАПИСАТЬ В ЛС</button>` : '';
    const hagBtn   = p.seller !== 'ATAKAMA_SHOP' ? `<button class="btn" style="background:#222;border-color:#888;flex:1;" onclick="openHaggleModal('${p.title}',${p.price},'${p.seller}')">ТОРГ</button>` : '';
    const favBtn   = `<button class="btn" style="background:${isFav?'#330000':'#111'};border-color:${isFav?'#ff0000':'#333'};flex:0 0 auto;" onclick="toggleFav(${idStr});openProductPage(${idStr})">${isFav?'♥ В ИЗБР.':'♡ ИЗБР.'}</button>`;
    actionHtml = `<div class="detail-actions">${p.status==='sold'?soldBtn:buyBtn}${lsBtn}${hagBtn}${favBtn}</div>`;
  }

  const statusColors = {available:'#00ff00', reserved:'#ffaa00', sold:'#ff0000'};
  const statusLabels = {available:'В НАЛИЧИИ', reserved:'ЗАРЕЗЕРВИРОВАНО', sold:'ПРОДАНО'};
  const idStr = typeof p.id === 'number' ? p.id : `'${p.id}'`;

  document.getElementById('detail-content-area').innerHTML = `
    <div class="detail-main">
      <div class="detail-gallery">
        <div class="detail-photo-main">${mainImgHtml}</div>
        <div class="detail-thumbnails">${thumbsHtml}</div>
      </div>
      <div class="detail-info">
        <h2 class="detail-title">${p.title}</h2>
        <div class="detail-meta">
          Выложил: <span onclick="openProfile('${p.seller}')">@${p.seller}</span>
          ${u&&u.verified?`<span class="verified-badge">✔ ПРОВЕРЕН(-А)</span>`:''}
          <br>Состояние: <b style="color:${p.condition==='НОВЬЕ'?'#00ff00':'#ff9900'};">${p.condition}</b>
          &nbsp;<span style="color:${statusColors[p.status]||'#00ff00'};font-weight:bold;font-size:14px;border:1px solid ${statusColors[p.status]||'#00ff00'};padding:1px 6px;">${statusLabels[p.status]||'В НАЛИЧИИ'}</span>
          <br><span style="font-size:13px;color:#555;">👁 ${p.views} просм. &nbsp;|&nbsp; ♥ ${p.fav} в избранном</span>
        </div>
        ${!p.isAuction ? `<div class="detail-price">${p.price} ₴</div>` : ''}
        ${actionHtml}
        ${bundleHtml}
        <div class="detail-desc" style="margin-top:15px;"><h4>Описание от продавца:</h4>${sanitize(p.desc)}</div>
        <div style="margin-top:18px;">
          <div style="font-size:13px;color:#00aaff;font-weight:bold;font-family:Impact;letter-spacing:1px;margin-bottom:6px;">📍 МЕСТОПОЛОЖЕНИЕ ПРОДАВЦА:</div>
          <div id="product-map" style="width:100%;height:220px;background:#01010a;border:2px solid #000044;"></div>
        </div>
        <div style="margin-top:12px;">
          <button class="btn-report" onclick="reportScammer('${p.seller}','${p.title}')">⚠ СООБЩИТЬ О НАРУШЕНИИ</button>
        </div>
      </div>
    </div>
    <div class="comments-section">
      <h3>Комментарии (${(p.comments||[]).length})</h3>
      ${commHtml}
      <div class="comment-form">
        <textarea id="comment-text-${p.id}" rows="3" placeholder="${currentUser ? 'Твой коммент...' : 'Войди или зарегайся чтобы писать комменты'}"></textarea>
        <div class="comment-form-actions">
          ${currentUser ? `
            <label class="comment-photo-label" for="comment-photo-${p.id}">📎 + ФОТО</label>
            <input type="file" id="comment-photo-${p.id}" accept="image/*" onchange="previewCommentPhoto(this,${idStr})">
            <span id="comment-photo-preview-${p.id}" style="font-size:12px;color:#00aaff;"></span>
            <button class="btn" style="background:#000066;border-color:#0055ff;" onclick="submitComment(${idStr})">Отправить</button>
          ` : `<button class="btn" style="background:#222;border-color:#555;" onclick="showSystemMessage('Гостевой режим','Зарегайся чтобы писать комменты!')">Войди чтобы написать</button>`}
        </div>
      </div>
    </div>`;

  renderSimilarProducts(id);
}

/* ===== КОММЕНТЫ ===== */
let pendingCommentPhotoData = {};

function previewCommentPhoto(input, pid) {
  if (!input.files[0]) return;
  const r = new FileReader();
  r.onload = e => {
    pendingCommentPhotoData[pid] = e.target.result;
    const span = document.getElementById(`comment-photo-preview-${pid}`);
    if (span) span.textContent = '📷 Фото добавлено';
  };
  r.readAsDataURL(input.files[0]);
}

async function submitComment(pid) {
  if (!currentUser) return showSystemMessage('Ошибка', 'Нужно войти!');
  const textarea = document.getElementById(`comment-text-${pid}`);
  const text = (textarea ? textarea.value : '').trim();
  if (!text) return showSystemMessage('Ошибка', 'Напиши хоть что-нибудь!');

  /* Сохраняем в Supabase если UUID */
  if (currentUser.id && typeof pid !== 'number') {
    try {
      await supabase.from('comments').insert({
        product_id: pid,
        author_id:  currentUser.id,
        text
      });
    } catch (e) {
      console.warn('comment insert error:', e);
    }
  }

  /* Обновляем локально для немедленного отображения */
  const p = productsDB.find(x=>x.id===pid);
  if (p) {
    const now = new Date();
    const timeStr = `${now.toLocaleDateString('ru')} ${now.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})}`;
    p.comments = p.comments || [];
    p.comments.push({
      author: currentUser.username,
      text,
      date:   timeStr,
      img:    pendingCommentPhotoData[pid] || null
    });
    delete pendingCommentPhotoData[pid];
  }
  openProductPage(pid);
}

function renderSimilarProducts(exId) {
  const grid = document.getElementById('similar-grid');
  grid.innerHTML = '';
  productsDB.filter(p=>p.id!==exId&&p.status!=='sold').sort(()=>Math.random()-0.5).slice(0,5).forEach(p=>{
    const imgHtml = p.imageUrls && p.imageUrls[0]
      ? `<img src="${p.imageUrls[0]}" style="width:100%;height:100%;object-fit:cover;">`
      : '[ФОТО]';
    const idStr = typeof p.id === 'number' ? p.id : `'${p.id}'`;
    grid.innerHTML += `
      <div class="product-card" onclick="openProductPage(${idStr})">
        <div class="product-img" style="height:140px;font-size:12px;">${imgHtml}</div>
        <div class="product-title" style="font-size:13px;height:32px;">${p.title}</div>
        <div class="product-price" style="font-size:16px;">${p.isAuction?'СТАВКА: '+p.currentBid:p.price} ₴</div>
      </div>`;
  });
}

function placeBid(id) {
  if (!currentUser) return showSystemMessage('Гость', 'Войди чтобы делать ставки!');
  const p = productsDB.find(x=>x.id===id);
  const bid = parseInt(document.getElementById('bid-input').value);
  if (bid >= (p.currentBid||0) + (p.bidStep||50)) {
    p.currentBid = bid;
    if (!p.bidHistory) p.bidHistory = [];
    p.bidHistory.push({user:currentUser.username, amount:bid, time:new Date().toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})});
    showSystemMessage('Ставка принята!', `Твоя ставка <b>${bid} ₴</b> засчитана!`);
    sendTelegramNotification(`🔥 НОВАЯ СТАВКА!\n\n@${currentUser.username} ставит ${bid} ₴ на «${p.title}»`);
    openProductPage(id);
  } else {
    showSystemMessage('ОШИБКА', `Минимальная ставка — <b>${(p.currentBid||0)+(p.bidStep||50)} ₴</b>`);
  }
}

/* ===== ПРОФИЛЬ ===== */
function openProfile(user) {
  if (user === 'ATAKAMA_SHOP') return showSystemMessage('Магазин', 'Это официальный магазин. Профиля нет.');
  switchView('profile-view');
  renderProfile(user);
}

function renderProfile(username) {
  const u = usersDB[username] || {regDate:'—',karma:0,subbed:false,voted:0,verified:false,city:'—',bio:'',nickColor:'#ffffff',avatarColor:'#00aaff',avatar:null,reviews:[]};
  const uProds  = productsDB.filter(p=>p.seller===username);
  const reviews = u.reviews||[];
  const pos     = reviews.filter(r=>r.pos).length;
  const neg     = reviews.filter(r=>!r.pos).length;

  const avatarHtml = u.avatar ? `<img src="${u.avatar}">` : '[АВАТАР]';

  let revHtml = reviews.length === 0
    ? `<p style="color:#888;font-size:15px;">Отзывов пока нет.</p>`
    : reviews.map(r=>`
        <div class="review-item${r.pos?'':' neg'}">
          <div class="review-author">@${r.author}
            <span class="${r.type==='buy'?'review-type-buy':'review-type-sell'}">${r.type==='buy'?'ПОКУПАТЕЛЬ':'ПРОДАВЕЦ'}</span>
            <span style="color:${r.pos?'#00ff00':'#ff0000'};font-size:18px;font-weight:bold;"> ${r.pos?'[+]':'[-]'}</span>
            <span class="review-date">${r.date}</span>
          </div>
          <div class="review-text">${sanitize(r.text)}</div>
        </div>`).join('');

  let prodsHtml = uProds.length === 0
    ? `<p style="color:#888;">У пользователя нет активных лотов.</p>`
    : uProds.map(p=>{
        const idStr = typeof p.id === 'number' ? p.id : `'${p.id}'`;
        const imgH = p.imageUrls && p.imageUrls[0]
          ? `<img src="${p.imageUrls[0]}" style="width:100%;height:100%;object-fit:cover;">`
          : '[ФОТО]';
        return `
        <div class="product-card${p.status==='sold'?' sold-card':''}" onclick="${p.status!=='sold'?'openProductPage('+idStr+')':''}">
          ${p.status==='sold'?'<div class="sold-overlay"><div class="sold-overlay-text">ПРОДАНО</div></div>':''}
          <div class="product-img" style="height:110px;font-size:12px;">${imgH}</div>
          <div class="product-title" style="font-size:13px;height:32px;">${p.title}</div>
          <div class="product-price" style="font-size:16px;">${p.isAuction?'СТАВКА: '+p.currentBid:p.price} ₴</div>
        </div>`;
      }).join('');

  document.getElementById('profile-content-area').innerHTML = `
    <div class="profile-header">
      <div class="profile-avatar-wrap" onclick="${currentUser&&currentUser.username===username?'openEditProfileModal()':''}">
        <div class="profile-avatar-box" style="border:3px solid ${u.avatarColor||'#00aaff'};">${avatarHtml}</div>
        ${currentUser&&currentUser.username===username?'<div class="avatar-edit-hint">✎ ИЗМЕНИТЬ<br>ПРОФИЛЬ</div>':''}
      </div>
      <div class="profile-info">
        <h2 class="profile-name" style="color:${u.nickColor||'#fff'};">@${username}${u.verified?` <span class="verified-badge">✔ ПРОВЕРЕН(-А)</span>`:''}${getTrustBadgeHtml(username)}</h2>
        <div class="profile-stats">
          На портале с: ${u.regDate} &nbsp;|&nbsp; Город: ${u.city||'—'}
          ${u.bio ? `<br><span style="color:#888;font-style:italic;">"${sanitize(u.bio)}"</span>` : ''}
          <br>Отзывы: <span style="color:#00ff00;">+${pos}</span> / <span style="color:#ff0000;">-${neg}</span>
        </div>
        <div style="margin-bottom:10px;">
          <span style="color:#00aaff;font-weight:bold;margin-right:12px;font-size:18px;">Рейтинг:</span>
          <div class="karma-box">
            <span class="karma-up" onclick="voteUser('${username}',1)">▲</span>
            <span class="karma-val" style="color:${u.karma>0?'#00ff00':u.karma<0?'#ff0000':'#888'};">${u.karma>0?'+'+u.karma:u.karma}</span>
            <span class="karma-down" onclick="voteUser('${username}',-1)">▼</span>
          </div>
        </div>
        <div style="margin-bottom:12px;background:#000a00;border:1px dashed #003300;padding:8px 10px;">
          <div style="font-size:11px;color:#008800;font-weight:bold;margin-bottom:6px;font-family:Impact;letter-spacing:1px;">📊 СТАТИСТИКА ПРОДАВЦА</div>
          ${getSellerStatsHtml(username)}
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button class="btn" style="background:${u.subbed?'#222':'#000066'};border-color:${u.subbed?'#555':'#00aaff'};" onclick="toggleSub('${username}')">${u.subbed?'ОТПИСАТЬСЯ':'+ ПОДПИСАТЬСЯ'}</button>
          <button class="btn" style="background:#111;border-color:#888;" onclick="openPmModal('${username}','Просто пообщаться')">НАПИСАТЬ В ЛИЧКУ</button>
          <button class="btn" style="background:#001a00;border-color:#008800;" onclick="openReviewModal('${username}')">✍ ОСТАВИТЬ ОТЗЫВ</button>
          <button class="btn-report" onclick="reportScammer('${username}','')" style="padding:8px 15px;">⚠ ПОЖАЛОВАТЬСЯ</button>
        </div>
      </div>
    </div>
    <div class="reviews-section">
      <h3>Отзывы о продавце (${reviews.length}): <span style="color:#00ff00;font-size:18px;"> +${pos}</span> / <span style="color:#ff0000;font-size:18px;"> -${neg}</span></h3>
      ${revHtml}
    </div>
    <h3 style="color:#fff;border-bottom:2px dashed #ff0000;padding-bottom:8px;">Лоты пользователя (${uProds.length}):</h3>
    <div class="products" style="margin-top:15px;">${prodsHtml}</div>`;
}

function toggleSub(user) { if(usersDB[user]){usersDB[user].subbed=!usersDB[user].subbed;renderProfile(user);} }
function voteUser(user,val) {
  if (!usersDB[user]) return;
  const u = usersDB[user];
  if (u.voted !== 0) return showSystemMessage('Голосование','1 юзер = 1 голос! Ты уже голосовал.');
  u.karma += val; u.voted = val; renderProfile(user);
}

/* ===== ОТЗЫВ ===== */
function openReviewModal(username) {
  openModal('✍ Оставить отзыв о @'+username, `
    <p style="margin-top:0;">Отзыв о сделке с <b style="color:#00aaff;">@${username}</b>:</p>
    <label style="color:#00aaff;font-weight:bold;">Ты был:</label>
    <select id="rv-type" style="width:100%;margin:5px 0 12px;">
      <option value="buy">Покупатель (купил у него)</option>
      <option value="sell">Продавец (продал ему)</option>
    </select>
    <label style="color:#00aaff;font-weight:bold;">Оценка:</label>
    <div style="display:flex;gap:20px;margin:8px 0 12px;">
      <label style="color:#00ff00;font-size:18px;cursor:pointer;"><input type="radio" name="rv-rt" value="pos" checked> [+] Положительный</label>
      <label style="color:#ff0000;font-size:18px;cursor:pointer;"><input type="radio" name="rv-rt" value="neg"> [-] Отрицательный</label>
    </div>
    <label style="color:#00aaff;font-weight:bold;">Текст отзыва:</label>
    <textarea id="rv-text" rows="4" style="width:100%;margin-top:5px;" placeholder="Опиши опыт сделки..."></textarea>
  `, `
    <button class="btn" style="background:#222;" onclick="closeModal()">Отмена</button>
    <button class="btn" style="background:#003300;border-color:#00ff00;" onclick="submitReview('${username}')">ОТПРАВИТЬ ОТЗЫВ</button>
  `);
}

function submitReview(username) {
  const type = document.getElementById('rv-type').value;
  const pos  = document.querySelector('input[name="rv-rt"]:checked').value === 'pos';
  const text = document.getElementById('rv-text').value.trim();
  if (!text) return showSystemMessage('Ошибка','Напиши текст отзыва!');
  if (!usersDB[username]) usersDB[username]={regDate:'—',karma:0,subbed:false,voted:0,verified:false,city:'—',bio:'',nickColor:'#ffffff',avatarColor:'#00aaff',avatar:null,reviews:[]};
  usersDB[username].reviews.unshift({author:currentUser?currentUser.username:'Аноним', type, pos, text, date:new Date().toLocaleDateString('ru')});
  usersDB[username].karma += pos ? 1 : -1;
  closeModal();
  showSystemMessage('Отзыв добавлен',`Спасибо! Отзыв о <b>@${username}</b> опубликован.`);
  renderProfile(username);
}

/* ===== ЖАЛОБА ===== */
function reportScammer(user, item) {
  openModal('⚠ СООБЩИТЬ О НАРУШЕНИИ', `
    <p style="color:#ff4444;font-weight:bold;margin-top:0;">Жалоба на: <b>@${user}</b>${item?` | Товар: <i>${item}</i>`:''}</p>
    <label style="color:#00aaff;font-weight:bold;">Причина:</label>
    <select style="width:100%;margin:8px 0 12px;">
      <option>Кидалово / Не отправил товар</option>
      <option>Товар не соответствует описанию</option>
      <option>Паленый товар под видом оригинала</option>
      <option>Угрозы / Оскорбления</option>
      <option>Разгон ставок с фейков</option>
      <option>Другое</option>
    </select>
    <label style="color:#00aaff;font-weight:bold;">Описание ситуации:</label>
    <textarea rows="4" style="width:100%;margin-top:5px;" placeholder="Опиши что произошло..."></textarea>
    <p style="color:#888;font-size:13px;margin-top:10px;">⚠ Ложные жалобы = бан жалобщика. Вычисляем по IP.</p>
  `, `
    <button class="btn" style="background:#222;" onclick="closeModal()">Отмена</button>
    <button class="btn" style="background:#330000;border-color:#ff0000;" onclick="showSystemMessage('Жалоба отправлена','Ушла администратору. Разберёмся в течение 24 часов.')">ОТПРАВИТЬ ЖАЛОБУ</button>
  `);
}

/* ===== ИЗБРАННОЕ ===== */
function toggleFav(id) {
  const p = productsDB.find(x=>x.id===id);
  if (favSet.has(id)) { favSet.delete(id); if(p) p.fav=Math.max(0,p.fav-1); }
  else { favSet.add(id); if(p) p.fav++; }
  const el = document.getElementById('fav-count');
  el.innerText = favSet.size;
  el.style.display = favSet.size > 0 ? 'flex' : 'none';
  applyFilters();
}

function openFavoritesModal() {
  if (favSet.size === 0) return openModal('♥ Избранное',`<p style="text-align:center;color:#888;">Пусто! Нажимай ♥ на карточках.</p>`);
  const items = productsDB.filter(p=>favSet.has(p.id));
  let html = '';
  items.forEach(p => {
    const idStr = typeof p.id === 'number' ? p.id : `'${p.id}'`;
    html += `<div style="display:flex;justify-content:space-between;align-items:center;padding:10px;background:#01010a;border:1px solid #000044;margin-bottom:8px;">
      <div>
        <div style="color:#fff;font-weight:bold;font-size:15px;">${p.title}</div>
        <div style="color:#888;font-size:13px;">@${p.seller} | ${p.city}</div>
      </div>
      <div style="text-align:right;">
        <div style="color:#ff4444;font-family:Tahoma;font-size:18px;font-weight:900;">${p.price} ₴</div>
        <div style="display:flex;gap:6px;margin-top:4px;">
          <button class="btn" style="font-size:12px;padding:3px 8px;" onclick="closeModal();openProductPage(${idStr})">ОТКРЫТЬ</button>
          <button class="btn" style="font-size:12px;padding:3px 8px;border-color:#ff0000;" onclick="toggleFav(${idStr});openFavoritesModal()">✖</button>
        </div>
      </div>
    </div>`;
  });
  openModal(`♥ ИЗБРАННОЕ (${favSet.size} шт.)`, html);
}

/* ===== УВЕДОМЛЕНИЯ ===== */
function toggleNotifPanel() {
  document.getElementById('notif-panel').classList.toggle('open');
  renderNotifList();
}
function renderNotifList() {
  const list = document.getElementById('notif-list');
  list.innerHTML = '';
  if (!notifications.length) { list.innerHTML='<div style="padding:15px;text-align:center;color:#555;">Уведомлений нет</div>'; return; }
  notifications.forEach(n => {
    list.innerHTML += `<div class="notif-item${n.unread?' unread':''}" onclick="markRead(${n.id})">${n.text}<span class="notif-time">${n.time}</span></div>`;
  });
}
function markRead(id) {
  const n = notifications.find(x=>x.id===id);
  if (n) n.unread = false;
  document.getElementById('notif-count').innerText = notifications.filter(x=>x.unread).length;
  renderNotifList();
}
function clearNotifs() {
  notifications.length = 0;
  document.getElementById('notif-count').innerText = '0';
  renderNotifList();
}

/* ===== ИСТОРИЯ ПРОСМОТРОВ ===== */
function renderHistoryBar() {
  const sec = document.getElementById('history-section');
  const scr = document.getElementById('history-scroll');
  if (!viewHistory.length) { sec.style.display='none'; return; }
  sec.style.display = 'block';
  scr.innerHTML = '';
  viewHistory.forEach(p => {
    const idStr = typeof p.id === 'number' ? p.id : `'${p.id}'`;
    const imgH = p.imageUrls && p.imageUrls[0]
      ? `<img src="${p.imageUrls[0]}" style="width:100%;height:100%;object-fit:cover;">`
      : '[ФОТО]';
    scr.innerHTML += `<div class="history-card" onclick="openProductPage(${idStr})">
      <div class="history-card-img">${imgH}</div>
      <div class="history-card-title">${p.title}</div>
      <div class="history-card-price">${p.isAuction?p.currentBid:p.price} ₴</div>
    </div>`;
  });
}

/* ===== МОДАЛКИ ===== */
const mOverlay = document.getElementById('custom-modal-overlay');
function openModal(title, content, footer) {
  document.getElementById('modal-title').innerText = title;
  document.getElementById('modal-content').innerHTML = content;
  document.getElementById('modal-footer').innerHTML = footer || `<button class="btn" onclick="closeModal()">Закрыть</button>`;
  mOverlay.style.display = 'flex';
}
function closeModal() { mOverlay.style.display = 'none'; }
function showSystemMessage(title, text) {
  openModal(title, `<p style="text-align:center;color:#fff;">${text}</p>`, `<button class="btn" onclick="closeModal()">ОК</button>`);
}

function addToCart(item) {
  cartCounter++;
  document.getElementById('cart-count').innerText = cartCounter;
}
function openPmModal(user, item) {
  switchRpTab('chat');
  if (!chatConvs[user]) chatConvs[user] = {msgs:[]};
  openChatWindow(user);
}
function openHaggleModal(item, price, user) {
  openModal('Торг', `<p>Текущая цена: <b style="color:#ff0000;">${price} ₴</b></p><label>Твоя цена (₴):</label><br><input type="number" style="width:150px;font-weight:bold;">`,
    `<button class="btn" style="background:#330000;border-color:#ff0000;" onclick="showSystemMessage('Торг','Предложение отправлено.')">Предложить</button>`);
}

/* ===== ПРАВИЛА / ПОЗОР ===== */
function showScammers() {
  openModal('ДОСКА ПОЗОРА (ЧЕРНЫЙ СПИСОК)', `
    <p style="color:#ff0000;font-weight:bold;font-size:22px;text-align:center;margin-top:0;">ОСТОРОЖНО! КИДАЛЫ!</p>
    <p style="color:#ccc;">Ниже список тех, кто кидает людей на деньги. Никакой предоплаты им!</p>
    <ul style="list-style:none;padding:0;">
      <li style="background:#1a0000;border:1px solid #ff0000;padding:15px;margin-bottom:12px;color:#aaa;">
        <b style="color:#fff;">Ник:</b> xX_Dark_Xx &nbsp; <b style="color:#fff;">ICQ:</b> 453-999-123<br>
        <b style="color:#fff;">WebMoney:</b> R123456789012<br>
        <i style="color:#ff9999;">Взял 1000 ₴ за ботинки Steel, удалился из аськи, не отправил.</i>
      </li>
      <li style="background:#1a0000;border:1px solid #ff0000;padding:15px;color:#aaa;">
        <b style="color:#fff;">Ник:</b> KipelovFan99 &nbsp; <b style="color:#fff;">WebMoney:</b> Z987654321098<br>
        <i style="color:#ff9999;">Разогнал ставки ботами, получил деньги, кинул в ЧС.</i>
      </li>
    </ul>
  `, `<button class="btn" style="background:#330000;border-color:#ff0000;" onclick="closeModal()">Я ПОНЯЛ, БУДУ ОСТОРОЖЕН</button>`);
}

function showRules() {
  openModal('ПРАВИЛА БАРАХОЛКИ "ATAKAMA"', `
    <div style="font-family:'Courier New';color:#00ff00;font-size:15px;background:#000;padding:20px;border:2px inset #555;">
      <h3 style="color:#fff;text-align:center;margin-top:0;">ОФИЦИАЛЬНЫЙ СВОД ПРАВИЛ (Обн: 01.09.2005)</h3>
      1.1. Администрация не несет ответственности за сделки.<br><br>
      1.2. ЗАПРЕЩЕНО: продажа наркотиков, оружия и краденого шмота.<br><br>
      1.3. АУКЦИОНЫ: Выиграл и отказался платить — Доска Позора.<br><br>
      1.4. Кнопка UP: раз в 24 часа.<br><br>
      С уважением, Администрация (GodOfMetal).
    </div>
  `, `<button class="btn" onclick="closeModal()">СОГЛАСЕН С ПРАВИЛАМИ</button>`);
}

/* ===== УРОВНИ ДОВЕРИЯ ===== */
function getTrustLevel(username) {
  const u    = usersDB[username];
  if (!u) return {level:0,label:'НОВИЧОК',cls:'trust-0'};
  const sold = productsDB.filter(p=>p.seller===username&&p.status==='sold').length;
  const pos  = (u.reviews||[]).filter(r=>r.pos).length;
  const score = sold + pos;
  if (score >= 15) return {level:3,label:'ЛЕГЕНДА',cls:'trust-3'};
  if (score >= 7)  return {level:2,label:'СТАРОЖИЛ',cls:'trust-2'};
  if (score >= 2)  return {level:1,label:'ПОСТОЯННЫЙ',cls:'trust-1'};
  return {level:0,label:'НОВИЧОК',cls:'trust-0'};
}
function getTrustBadgeHtml(username) {
  const t = getTrustLevel(username);
  return `<span class="trust-badge ${t.cls}">${t.label}</span>`;
}

/* ===== СТАТИСТИКА ПРОДАВЦА ===== */
function getSellerStats(username) {
  const all  = productsDB.filter(p=>p.seller===username);
  const sold = all.filter(p=>p.status==='sold').length;
  const u    = usersDB[username]||{};
  const pos  = (u.reviews||[]).filter(r=>r.pos).length;
  const neg  = (u.reviews||[]).filter(r=>!r.pos).length;
  const pct  = (pos+neg) > 0 ? Math.round(pos/(pos+neg)*100) : 100;
  const resp = ['< 1 ч','~2 ч','~4 ч','~1 дня'][Math.min(3, Math.floor(Math.random()*4))];
  return {sold, total:all.length, pct, resp};
}
function getSellerStatsHtml(username) {
  const s = getSellerStats(username);
  return `
    <div class="seller-stats-grid">
      <div class="stat-box"><div class="stat-val">${s.sold}</div><div class="stat-lbl">Продано</div></div>
      <div class="stat-box"><div class="stat-val" style="color:${s.pct>=80?'#00ff00':'#ff9900'};">${s.pct}%</div><div class="stat-lbl">Позитив</div></div>
      <div class="stat-box"><div class="stat-val" style="font-size:14px;color:#00aaff;">${s.resp}</div><div class="stat-lbl">Ответ</div></div>
      <div class="stat-box"><div class="stat-val" style="font-size:14px;">${s.total}</div><div class="stat-lbl">Лотов</div></div>
    </div>`;
}

/* ===== ТЕГИ ===== */
const allTags = ['#punk','#emo','#grunge','#y2k','#metal','#goth','#hardcore','#skinhead','#skate','#vintage','#streetwear','#darkcore'];
let activeTag = null;

function renderTagsBar() {
  const existing = document.getElementById('tags-bar');
  if (existing) return;
  const toolbar = document.querySelector('.toolbar');
  if (!toolbar) return;
  const bar = document.createElement('div');
  bar.id = 'tags-bar';
  bar.style.cssText = 'background:#010108;border-bottom:1px dashed #000033;padding:8px 30px;display:flex;gap:6px;flex-wrap:wrap;align-items:center;';
  bar.innerHTML = `<span style="font-size:12px;color:#444;font-family:'Courier New';margin-right:4px;">ТЕГИ:</span>` +
    allTags.map(t=>`<span class="tag" onclick="filterByTag('${t}')">${t}</span>`).join('');
  toolbar.parentNode.insertBefore(bar, toolbar);
}

function filterByTag(tag) {
  if (activeTag === tag) {
    activeTag = null;
    document.querySelectorAll('.tag').forEach(el=>el.classList.remove('active-tag'));
    applyFilters();
    return;
  }
  activeTag = tag;
  document.querySelectorAll('.tag').forEach(el=>{
    el.classList.toggle('active-tag', el.textContent===tag);
  });
  const keyword = tag.replace('#','').toLowerCase();
  const list = productsDB.filter(p =>
    p.title.toLowerCase().includes(keyword) ||
    (p.desc||'').toLowerCase().includes(keyword) ||
    p.seller.toLowerCase().includes(keyword)
  );
  renderBoard(list.length ? list : productsDB);
}

/* ===== ТАЙМЕР АУКЦИОНА ===== */
const auctionTimers = {};

function startAuctionTimer(auctionId, containerEl) {
  if (auctionTimers[auctionId]) clearInterval(auctionTimers[auctionId].interval);
  if (!auctionTimers[auctionId]) {
    auctionTimers[auctionId] = { endTime: Date.now() + 2*60*60*1000 };
  }
  const tick = () => {
    const rem = auctionTimers[auctionId].endTime - Date.now();
    const el  = document.getElementById(`auction-timer-${auctionId}`);
    if (!el) { clearInterval(auctionTimers[auctionId].interval); return; }
    if (rem <= 0) { el.textContent = '⏰ ТОРГИ ЗАВЕРШЕНЫ'; clearInterval(auctionTimers[auctionId].interval); return; }
    const h = Math.floor(rem/3600000);
    const m = Math.floor((rem%3600000)/60000);
    const s = Math.floor((rem%60000)/1000);
    el.textContent = `⏱ ${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
    el.className = 'auction-timer' + (rem < 600000 ? ' urgent' : '');
  };
  tick();
  auctionTimers[auctionId].interval = setInterval(tick, 1000);
}

/* ===== АВТО-СТАВКА ===== */
const autoBids = {};
function setAutoBid(pid, max) {
  autoBids[pid] = max;
  addActivityEvent({type:'bid', user:currentUser?currentUser.username:'Ты', pid, amount:`авто до ${max} ₴`});
}
function checkAutoBid(pid) {
  if (!autoBids[pid]) return;
  const p = productsDB.find(x=>x.id===pid);
  if (!p) return;
  const nextBid = (p.currentBid||0) + (p.bidStep||50);
  if (nextBid <= autoBids[pid]) {
    p.currentBid = nextBid;
    p.bidHistory = p.bidHistory||[];
    p.bidHistory.push({user:`[АВТО] ${currentUser?currentUser.username:'Ты'}`, amount:nextBid, time:new Date().toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})});
    addActivityEvent({type:'bid', user:currentUser?currentUser.username:'Ты', pid, amount:nextBid+' ₴ (авто)'});
  }
}

/* ===== ЛЕНТА АКТИВНОСТИ ===== */
const activityFeedData = [
  {type:'sell', user:'Biker_Vasya', pid:6, text:'продал', itemTitle:'Косуха (Натуральная кожа)', time:'2 мин назад'},
  {type:'new',  user:'Satan666',    pid:8, text:'выставил', itemTitle:'Медиатор Кипелова', time:'7 мин назад'},
  {type:'bid',  user:'RiffRaff',    pid:8, text:'поставил 550 ₴ на', itemTitle:'Медиатор Кипелова', time:'14 мин назад'},
  {type:'buy',  user:'EmoBoy_2007', pid:1, text:'купил', itemTitle:'Джинсы трубы JNCO', time:'21 мин назад'},
  {type:'comment', user:'DarkLord', pid:5, text:'прокомментировал', itemTitle:'Худи с пентаграммой', time:'35 мин назад'},
  {type:'new',  user:'GothGirl90',  pid:9, text:'выставила', itemTitle:'ЛОТ: Куртка + Футба', time:'1 ч назад'},
  {type:'bid',  user:'IronFist',    pid:8, text:'поставил 350 ₴ на', itemTitle:'Медиатор Кипелова', time:'1 ч назад'},
  {type:'buy',  user:'PunkGirl',    pid:3, text:'купила', itemTitle:'Скейтерские тапки Osiris', time:'2 ч назад'},
  {type:'new',  user:'CoreyT_Fan',  pid:2, text:'выставил', itemTitle:'Футболка Slipknot', time:'3 ч назад'},
  {type:'sell', user:'GothGirl90',  pid:4, text:'зарезервировала', itemTitle:'Ремень 3 ряда шипов', time:'4 ч назад'},
];

function addActivityEvent(evt) {
  const p = productsDB.find(x=>x.id===evt.pid);
  activityFeedData.unshift({
    type: evt.type, user: evt.user, pid: evt.pid,
    text: evt.text||'', itemTitle: p ? p.title : '', time: 'только что'
  });
  if (activityFeedData.length > 30) activityFeedData.pop();
  renderActivityFeed();
}

const actTypeClass = {sell:'act-type-sell', buy:'act-type-buy', bid:'act-type-bid', new:'act-type-new', comment:'act-type-comment'};
const actTypeIcon  = {sell:'💸', buy:'🛒', bid:'🔥', new:'📦', comment:'💬'};
const actTypeVerb  = {sell:'продал(а)', buy:'купил(а)', bid:'сделал(а) ставку на', new:'выставил(а)', comment:'написал(а) в'};

function renderActivityFeed() {
  const feed = document.getElementById('activity-feed');
  if (!feed) return;
  feed.innerHTML = activityFeedData.map(a => {
    const verb = a.text || actTypeVerb[a.type] || '';
    const p    = productsDB.find(x=>x.id===a.pid);
    const idStr = a.pid !== null && a.pid !== undefined ? (typeof a.pid==='number' ? a.pid : `'${a.pid}'`) : null;
    return `<div class="act-item ${actTypeClass[a.type]||''}" onclick="${p&&p.status!=='sold'&&idStr?'openProductPage('+idStr+')':'openProfile(\''+a.user+'\')'}">
      <span class="act-icon">${actTypeIcon[a.type]||'•'}</span>
      <span class="act-text">
        <span class="act-nick" onclick="event.stopPropagation();openProfile('${a.user}')">@${a.user}</span>
        ${verb}
        ${a.itemTitle ? `<span class="act-item-title"> «${a.itemTitle}»</span>` : ''}
        <span class="act-time">${a.time}</span>
      </span>
    </div>`;
  }).join('');
}

const simulatedEvents = [
  {type:'bid',  user:'MetalHead2',  pid:8, text:'поставил 650 ₴ на'},
  {type:'new',  user:'PunkKid99',   pid:2, text:'лайкнул'},
  {type:'comment', user:'GothGirl90', pid:5, text:'прокомментировала'},
  {type:'buy',  user:'RockFan99',   pid:7, text:'добавил в избранное'},
  {type:'bid',  user:'IronFist',    pid:8, text:'поставил 700 ₴ на'},
];
let simIdx = 0;
function simulateLiveEvent() {
  const evt = simulatedEvents[simIdx % simulatedEvents.length];
  simIdx++;
  addActivityEvent(evt);
  setTimeout(simulateLiveEvent, 8000 + Math.random() * 10000);
}
setTimeout(simulateLiveEvent, 5000);

/* ===== ЧАТ / ЛС ===== */
const chatConvs = {
  'SkaterBoy88': {msgs:[
    {mine:false, text:'Привет! Насчёт джинсов — отдашь за 1600?', time:'14:22'},
    {mine:true,  text:'Ага, договорились. Наличкой?', time:'14:30'},
    {mine:false, text:'Можно и картой. Завтра удобно?', time:'14:31'},
  ]},
  'Satan666': {msgs:[
    {mine:false, text:'Бро, есть ещё медиаторы?', time:'Вчера'},
  ]},
  'Biker_Vasya': {msgs:[
    {mine:true,  text:'Легенда! Жаль косуха ушла :(', time:'2 дня назад'},
    {mine:false, text:'Скоро ещё выставлю, подпишись.', time:'2 дня назад'},
  ]},
};
let openConvUser = null;

function renderChatList() {
  const list = document.getElementById('chat-list');
  if (!list) return;
  const convUsers = Object.keys(chatConvs);
  let totalUnread = 0;
  list.innerHTML = convUsers.map(u => {
    const conv = chatConvs[u];
    const last = conv.msgs[conv.msgs.length-1];
    const unread = conv.msgs.filter(m=>!m.mine&&!m.read).length;
    totalUnread += unread;
    const ud = usersDB[u]||{};
    const avatarHtml = ud.avatar ? `<img src="${ud.avatar}">` : '';
    return `<div class="chat-conv-item${openConvUser===u?' active-conv':''}" onclick="openChatWindow('${u}')">
      <div class="chat-conv-avatar" style="border-color:${ud.avatarColor||'#000044'};">${avatarHtml||u[0].toUpperCase()}</div>
      <div class="chat-conv-info">
        <div class="chat-conv-nick" style="color:${ud.nickColor||'#00aaff'};">@${u}</div>
        <div class="chat-conv-last">${last ? (last.mine?'Ты: ':'')+last.text : ''}</div>
      </div>
      ${unread>0?`<div class="chat-conv-unread">${unread}</div>`:''}
    </div>`;
  }).join('');
  const badge = document.getElementById('chat-unread-badge');
  if (badge) badge.textContent = totalUnread > 0 ? `(${totalUnread})` : '';
}

function openChatWindow(username) {
  openConvUser = username;
  if (!chatConvs[username]) chatConvs[username] = {msgs:[]};
  chatConvs[username].msgs.forEach(m=>{ if(!m.mine) m.read=true; });
  document.getElementById('chat-list-view').style.display = 'none';
  const win = document.getElementById('chat-window');
  win.classList.add('open');
  document.getElementById('chat-window-nick').textContent = '@'+username;
  renderChatMessages();
  renderChatList();
}

function closeChatWindow() {
  openConvUser = null;
  document.getElementById('chat-list-view').style.display = 'flex';
  document.getElementById('chat-window').classList.remove('open');
}

function renderChatMessages() {
  const container = document.getElementById('chat-messages');
  if (!container || !openConvUser) return;
  const msgs = chatConvs[openConvUser].msgs;
  container.innerHTML = msgs.map(m=>`
    <div class="chat-msg ${m.mine?'mine':'theirs'}">
      ${m.text !== '📷' ? sanitize(m.text) : ''}
      ${m.img ? `<img src="${m.img}" class="chat-msg-img" onclick="window.open(this.src)">` : ''}
      <span class="chat-msg-time">${m.time}</span>
    </div>`).join('');
  container.scrollTop = container.scrollHeight;
}

let pendingChatPhoto = null;

function attachChatPhoto(input) {
  if (!input.files[0]) return;
  const r = new FileReader();
  r.onload = e => {
    pendingChatPhoto = e.target.result;
    const prev = document.getElementById('chat-photo-preview');
    const name = document.getElementById('chat-photo-name');
    if (prev) prev.style.display = 'flex';
    if (name) name.textContent = '📷 ' + input.files[0].name;
  };
  r.readAsDataURL(input.files[0]);
}

function clearChatPhoto() {
  pendingChatPhoto = null;
  const prev = document.getElementById('chat-photo-preview');
  if (prev) prev.style.display = 'none';
  const inp = document.getElementById('chat-photo-input');
  if (inp) inp.value = '';
}

function sendChatMsg() {
  const input = document.getElementById('chat-input');
  const text  = (input ? input.value : '').trim();
  if (!text && !pendingChatPhoto || !openConvUser) return;
  if (!chatConvs[openConvUser]) chatConvs[openConvUser] = {msgs:[]};
  const time = new Date().toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'});
  chatConvs[openConvUser].msgs.push({mine:true, text: text || '📷', time, read:true, img: pendingChatPhoto||null});
  if (input) input.value = '';
  clearChatPhoto();
  renderChatMessages();
  renderChatList();
  setTimeout(() => {
    const replies = ['Ок, понял!','Договорились.','Дай подумаю.','Ок, завтра уточню.','Норм, пиши в личку.','Красиво 👌'];
    chatConvs[openConvUser].msgs.push({mine:false, text:replies[Math.floor(Math.random()*replies.length)], time:new Date().toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'}), read:false});
    if (openConvUser) renderChatMessages();
    renderChatList();
  }, 1500 + Math.random()*2000);
}

/* ===== ПЕРЕКЛЮЧЕНИЕ ВКЛАДОК ПАНЕЛИ ===== */
function switchRpTab(tab) {
  document.querySelectorAll('.rp-tab').forEach((el,i)=>el.classList.toggle('active', (tab==='activity'&&i===0)||(tab==='chat'&&i===1)));
  document.getElementById('rp-activity').classList.toggle('active', tab==='activity');
  document.getElementById('rp-chat').classList.toggle('active', tab==='chat');
  if (tab==='chat') renderChatList();
}

/* ===== openProductPage — ТАЙМЕР + АВТО-СТАВКА + КУПИТЬ СРАЗУ ===== */
async function openProductPage(id) {
  await _openProductPageBase(id);
  const p = productsDB.find(x=>x.id===id);
  if (p && p.isAuction) {
    const ab = document.querySelector('.auction-block');
    if (ab) {
      const timerDiv = document.createElement('div');
      timerDiv.innerHTML = `<div id="auction-timer-${id}" class="auction-timer">⏱ --:--:--</div>`;
      ab.insertBefore(timerDiv.firstChild, ab.firstChild);
      startAuctionTimer(id, ab);

      const buyNowPrice = Math.round((p.currentBid||0) * 1.5);
      const idStr = typeof id === 'number' ? id : `'${id}'`;
      const buyNowBtn = document.createElement('div');
      buyNowBtn.style.cssText = 'margin-top:10px;';
      buyNowBtn.innerHTML = `<button class="btn" style="background:#1a0a00;border-color:#ff6600;color:#ff9900;font-size:14px;padding:8px 16px;" onclick="buyNow(${idStr},${buyNowPrice})">⚡ КУПИТЬ СРАЗУ — ${buyNowPrice} ₴</button>
      <div style="font-size:12px;color:#555;margin-top:4px;">Не ждёшь конца торгов — берёшь сразу по цене ${buyNowPrice} ₴</div>`;
      ab.appendChild(buyNowBtn);

      const autoDiv = document.createElement('div');
      autoDiv.style.cssText = 'margin-top:10px;padding-top:10px;border-top:1px dashed #330033;';
      autoDiv.innerHTML = `
        <div style="font-size:13px;color:#aa44ff;font-weight:bold;margin-bottom:6px;">🤖 АВТО-СТАВКА</div>
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <input type="number" id="auto-bid-input-${id}" placeholder="Макс. ₴" style="width:110px;font-size:14px;border-color:#660088;">
          <button class="btn" style="background:#110011;border-color:#660088;color:#aa44ff;font-size:13px;padding:6px 12px;" onclick="activateAutoBid(${idStr})">ВКЛЮЧИТЬ</button>
        </div>
        ${autoBids[id]?`<div style="font-size:12px;color:#aa44ff;margin-top:5px;">✓ Авто активна до <b>${autoBids[id]} ₴</b></div>`:''}
        <div style="font-size:11px;color:#555;margin-top:4px;">Система сама перебивает чужие ставки до указанного максимума.</div>`;
      ab.appendChild(autoDiv);
    }
  }
  if (p) {
    const detailInfo = document.querySelector('.detail-info');
    if (detailInfo) {
      const pTags = (p.tags || []);
      if (pTags.length) {
        const tagDiv = document.createElement('div');
        tagDiv.style.cssText = 'margin-top:12px;';
        tagDiv.innerHTML = `<div style="font-size:12px;color:#444;margin-bottom:4px;">ТЕГИ:</div>` +
          pTags.map(t=>`<span class="tag" onclick="filterByTag('${t}')">${t}</span>`).join('');
        detailInfo.appendChild(tagDiv);
      }
    }
  }
}

function buyNow(id, price) {
  if (!currentUser) return showSystemMessage('Гость','Войди чтобы купить!');
  const p = productsDB.find(x=>x.id===id);
  if (p) p.status = 'sold';
  addActivityEvent({type:'buy', user:currentUser.username, pid:id, text:'купил(а) сразу'});
  sendTelegramNotification(`⚡ ПОКУПКА СРАЗУ!\n\n@${currentUser.username} купил(а) «${p?.title}» за ${price} ₴`);
  showSystemMessage('⚡ КУПЛЕНО!',`Ты купил(а) <b>"${p?.title}"</b> за <b>${price} ₴</b> минуя аукцион!`);
  goBackToBoard();
  applyFilters();
}

function activateAutoBid(id) {
  if (!currentUser) return showSystemMessage('Гость','Войди!');
  const input = document.getElementById(`auto-bid-input-${id}`);
  const max   = parseInt(input?input.value:0);
  const p     = productsDB.find(x=>x.id===id);
  if (!max || max <= (p?.currentBid||0)) return showSystemMessage('Авто-ставка',`Введи сумму больше текущей ставки (${p?.currentBid||0} ₴)`);
  setAutoBid(id, max);
  checkAutoBid(id);
  openProductPage(id);
}

/* ===== РЕНДЕР ДОСКИ С TRUST BADGE ===== */
function renderBoard(list) {
  _renderBoardBase(list);
  document.querySelectorAll('.product-card:not(.sold-card)').forEach(card => {
    const onClick = card.getAttribute('onclick');
    if (!onClick) return;
    const m = onClick.match(/openProductPage\((\d+)\)/);
    if (!m) return;
    const pid = parseInt(m[1]);
    const p   = productsDB.find(x=>x.id===pid);
    if (!p) return;
    const sellerEl = card.querySelector('.product-seller');
    if (sellerEl && !sellerEl.querySelector('.trust-badge')) {
      sellerEl.insertAdjacentHTML('beforeend', getTrustBadgeHtml(p.seller));
    }
  });
  renderTagsBar();
}

/* ===== ФОРУМ ===== */
const forumThreads = [
  {id:1, pinned:true,  icon:'📌', title:'ПРАВИЛА ФОРУМА И БАРАХОЛКИ — ЧИТАТЬ ВСЕМ!', author:'GodOfMetal', date:'01.09.2005', replies:[
    {author:'GodOfMetal', date:'01.09.2005 09:00', text:'Добро пожаловать. Будьте вежливы, не флудите, уважайте других. Кидалы улетают в бан без предупреждения.'},
  ]},
  {id:2, pinned:true,  icon:'🔥', title:'МЕГАТРЕД: Лучшие находки барахолки 2005-2026', author:'SkaterBoy88', date:'15.03.2005', replies:[
    {author:'SkaterBoy88', date:'15.03.2005 14:22', text:'Скидываем сюда самые крутые находки. Я вот нашёл оригинальные JNCO 2001 года — практически новые!'},
    {author:'GothGirl90',  date:'16.03.2005 11:10', text:'Я тут нашла косуху на 4 размера меньше чем надо, но всё равно взяла. Кожа — огонь 🔥'},
    {author:'Biker_Vasya', date:'17.03.2005 20:45', text:'Мои гриндерсы 2002 года до сих пор живые. Сталь в носке не ржавеет. Классика!'},
  ]},
  {id:3, pinned:false, icon:'💬', title:'КТО ЕДЕТ НА КОНЦЕРТ АРИИ? Собираем тусовку!', author:'Satan666', date:'10.03.2026', replies:[
    {author:'Satan666',   date:'10.03.2026 18:00', text:'Ария 25 апреля в Москве. Кто идёт? Пишите, скоординируемся!'},
    {author:'MetalHead',  date:'10.03.2026 19:15', text:'Я иду! Пит или балкон?'},
    {author:'IronFist',   date:'11.03.2026 09:30', text:'Балкон сосёт, только пит. Встречаемся у входа за час.'},
    {author:'Satan666',   date:'11.03.2026 10:00', text:'ОК, пит. Я буду в балахоне с пентаграммой, не потеряетесь.'},
  ]},
  {id:4, pinned:false, icon:'❓', title:'Как отличить оригинал Osiris от подделки?', author:'PunkKid99', date:'12.03.2026', replies:[
    {author:'PunkKid99',    date:'12.03.2026 12:00', text:'Купил тапки, что-то кажется палевом. Есть знатоки?'},
    {author:'SkaterBoy88', date:'12.03.2026 13:22', text:'Смотри на швы — у оригинала они ровные и двойные. На подошве должен быть логотип литой, не наклейка.'},
    {author:'ATAKAMA_SHOP',date:'12.03.2026 15:00', text:'У нас только официальные завозы. Если брал у нас — гарантируем оригинал.'},
  ]},
  {id:5, pinned:false, icon:'🤝', title:'Обмен: ищу Мартинсы 43, отдам штаны JNCO 32', author:'EmoBoy_2007', date:'14.03.2026', replies:[
    {author:'EmoBoy_2007', date:'14.03.2026 10:00', text:'Мартинсы любые, главное 43 размер и 8+ колец. Штаны в отличном состоянии, носил сезон.'},
    {author:'GothGirl90',  date:'14.03.2026 17:00', text:'У меня есть Мартинсы 43, 10 колец. Но хочу добавку деньгами.'},
  ]},
  {id:6, pinned:false, icon:'🎸', title:'Флудилка: что слушаешь прямо сейчас?', author:'RockFan99', date:'01.03.2026', replies:[
    {author:'RockFan99',   date:'01.03.2026 12:00', text:'Я — Sepultura, Roots. Классика.'},
    {author:'CoreyT_Fan',  date:'01.03.2026 14:00', text:'Slipknot vol.3 на репите уже неделю.'},
    {author:'GothGirl90',  date:'02.03.2026 09:00', text:'HIM - Dark Light. Осенний мод.'},
    {author:'Satan666',    date:'02.03.2026 11:30', text:'Burzum acoustic sessions. Не для всех.'},
    {author:'Biker_Vasya', date:'03.03.2026 20:00', text:'ДДТ - Осень. По настроению.'},
  ]},
];

let currentForumThread = null;
let pendingForumPhoto  = null;

function openForumModal() {
  document.getElementById('forum-modal-overlay').style.display = 'flex';
  renderForumThreadList();
}
function closeForumModal() {
  document.getElementById('forum-modal-overlay').style.display = 'none';
  currentForumThread = null;
}

function renderForumThreadList() {
  document.getElementById('forum-modal-title').textContent = '💬 ФОРУМ ATAKAMA';
  const body    = document.getElementById('forum-modal-body');
  const pinned  = forumThreads.filter(t=>t.pinned);
  const regular = forumThreads.filter(t=>!t.pinned);

  const threadHtml = (threads) => threads.map(t => `
    <div class="forum-thread${t.pinned?' pinned':''}" onclick="openForumThread(${t.id})">
      <div class="forum-thread-icon">${t.icon}</div>
      <div class="forum-thread-body">
        <div class="forum-thread-title">${t.pinned?'<span style="color:#ffaa00;font-size:12px;font-family:Impact;letter-spacing:1px;">ЗАКРЕП</span> ':''} ${t.title}</div>
        <div class="forum-thread-meta">
          <span class="ft-nick" onclick="event.stopPropagation();closeForumModal();openProfile('${t.author}')">@${t.author}</span>
          &nbsp;·&nbsp; ${t.date}
        </div>
      </div>
      <div class="forum-thread-replies">
        <b>${t.replies.length}</b>
        <span>постов</span>
      </div>
    </div>`).join('');

  body.innerHTML = `
    <div style="padding:10px 15px;display:flex;justify-content:space-between;align-items:center;border-bottom:1px dashed #0a0a1a;flex-shrink:0;">
      <span style="font-size:12px;color:#444;font-family:'Courier New';">РАЗДЕЛЫ: ВСЕ ТЕМЫ</span>
      ${currentUser?`<button class="btn" style="font-size:12px;padding:5px 12px;background:#000066;border-color:#ff0000;" onclick="openNewThreadForm()">+ НОВАЯ ТЕМА</button>`:'<span style="font-size:12px;color:#555;">Войди чтобы писать</span>'}
    </div>
    <div class="forum-thread-list">
      ${threadHtml(pinned)}
      <div style="padding:6px 15px;font-size:11px;color:#333;font-family:'Courier New';border-bottom:1px dashed #0a0a1a;background:#010106;">— ОБЫЧНЫЕ ТЕМЫ —</div>
      ${threadHtml(regular)}
    </div>`;
}

function openForumThread(id) {
  currentForumThread = forumThreads.find(t=>t.id===id);
  if (!currentForumThread) return;
  document.getElementById('forum-modal-title').textContent = `💬 ${currentForumThread.title.substring(0,40)}…`;
  const body = document.getElementById('forum-modal-body');

  const postsHtml = currentForumThread.replies.map((r,i) => {
    const ud = usersDB[r.author]||{};
    const avatarHtml = ud.avatar ? `<img src="${ud.avatar}">` : r.author[0].toUpperCase();
    return `<div class="forum-post" style="${i%2===0?'background:#010106':''}">
      <div class="forum-post-header">
        <div class="forum-post-avatar" style="border-color:${ud.avatarColor||'#000044'};">${avatarHtml}</div>
        <div class="forum-post-info">
          <div class="forum-post-nick" onclick="closeForumModal();openProfile('${r.author}')">@${r.author}${getTrustBadgeHtml(r.author)}</div>
          <div class="forum-post-date">${r.date}</div>
        </div>
        <div style="font-size:12px;color:#333;">№${i+1}</div>
      </div>
      <div class="forum-post-text">
        ${sanitize(r.text)}
        ${r.img?`<img src="${sanitize(r.img)}" class="forum-post-img" onclick="window.open(this.src)">`:''}
      </div>
    </div>`;
  }).join('');

  const replyArea = currentUser ? `
    <div class="forum-reply-area">
      <textarea id="forum-reply-text" rows="3" placeholder="Твой ответ..."></textarea>
      <div class="forum-reply-actions">
        <label style="background:#000511;border:2px dashed #003366;color:#0055aa;font-size:13px;font-weight:bold;padding:5px 10px;cursor:pointer;letter-spacing:1px;" for="forum-photo-input">📎 ФОТО</label>
        <input type="file" id="forum-photo-input" accept="image/*" style="display:none;" onchange="attachForumPhoto(this)">
        <span id="forum-photo-name" style="font-size:12px;color:#00aaff;"></span>
        <button class="btn" style="background:#000066;border-color:#0055ff;font-size:13px;padding:6px 14px;margin-left:auto;" onclick="submitForumReply()">ОТПРАВИТЬ</button>
      </div>
    </div>` : `<div style="padding:10px 15px;background:#01010a;border-top:1px dashed #000044;font-size:13px;color:#555;flex-shrink:0;">Войди чтобы отвечать в темах.</div>`;

  body.innerHTML = `
    <div class="forum-nav">
      <button class="forum-back-btn" onclick="renderForumThreadList()">‹</button>
      <span class="forum-nav-title">${currentForumThread.title}</span>
      <span style="font-size:12px;color:#444;">${currentForumThread.replies.length} постов</span>
    </div>
    <div style="flex-grow:1;overflow-y:auto;">${postsHtml}</div>
    ${replyArea}`;

  setTimeout(() => {
    const scrollArea = body.querySelector('div[style*="overflow-y"]');
    if (scrollArea) scrollArea.scrollTop = scrollArea.scrollHeight;
  }, 50);
}

function attachForumPhoto(input) {
  if (!input.files[0]) return;
  const r = new FileReader();
  r.onload = e => {
    pendingForumPhoto = e.target.result;
    const name = document.getElementById('forum-photo-name');
    if (name) name.textContent = '📷 ' + input.files[0].name;
  };
  r.readAsDataURL(input.files[0]);
}

function submitForumReply() {
  if (!currentUser || !currentForumThread) return;
  const textarea = document.getElementById('forum-reply-text');
  const text = (textarea ? textarea.value : '').trim();
  if (!text && !pendingForumPhoto) return showSystemMessage('Ошибка','Напиши что-нибудь!');
  const now = new Date();
  const dateStr = `${now.toLocaleDateString('ru')} ${now.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})}`;
  currentForumThread.replies.push({
    author: currentUser.username, date: dateStr,
    text: text || '', img: pendingForumPhoto || null
  });
  pendingForumPhoto = null;
  addActivityEvent({type:'comment', user:currentUser.username, pid:null, text:'написал(а) в теме форума'});
  openForumThread(currentForumThread.id);
}

function openNewThreadForm() {
  if (!currentUser) return;
  document.getElementById('forum-modal-title').textContent = '✏ НОВАЯ ТЕМА';
  const body = document.getElementById('forum-modal-body');
  body.innerHTML = `
    <div class="forum-nav">
      <button class="forum-back-btn" onclick="renderForumThreadList()">‹</button>
      <span class="forum-nav-title">СОЗДАТЬ ТЕМУ</span>
    </div>
    <div style="padding:20px;flex-grow:1;">
      <label style="color:#00aaff;font-weight:bold;display:block;margin-bottom:5px;">Заголовок темы:</label>
      <input type="text" id="new-thread-title" placeholder="Например: Меняю кеды на косуху..." style="width:100%;margin-bottom:12px;">
      <label style="color:#00aaff;font-weight:bold;display:block;margin-bottom:5px;">Первое сообщение:</label>
      <textarea id="new-thread-text" rows="6" style="width:100%;margin-bottom:12px;" placeholder="Опиши подробнее..."></textarea>
      <div style="display:flex;gap:10px;">
        <button class="btn" style="background:#222;" onclick="renderForumThreadList()">Отмена</button>
        <button class="btn" style="background:#000066;border-color:#ff0000;" onclick="createForumThread()">СОЗДАТЬ ТЕМУ</button>
      </div>
    </div>`;
}

function createForumThread() {
  if (!currentUser) return;
  const title = (document.getElementById('new-thread-title').value||'').trim();
  const text  = (document.getElementById('new-thread-text').value||'').trim();
  if (!title) return showSystemMessage('Ошибка','Введи заголовок темы!');
  if (!text)  return showSystemMessage('Ошибка','Напиши первое сообщение!');
  const now = new Date();
  const dateStr = `${now.toLocaleDateString('ru')} ${now.toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})}`;
  const newId = forumThreads.length + 1;
  forumThreads.push({
    id: newId, pinned: false, icon: '💬',
    title, author: currentUser.username, date: now.toLocaleDateString('ru'),
    replies: [{author: currentUser.username, date: dateStr, text}]
  });
  addActivityEvent({type:'new', user:currentUser.username, pid:null, text:'создал(а) тему на форуме'});
  renderForumThreadList();
}

/* ================================================================
   ═══════════════════════════════════════════════════════════════
   ДОПОЛНИТЕЛЬНЫЕ СЕРВИСЫ
   ═══════════════════════════════════════════════════════════════

   КАК НАСТРОИТЬ КАЖДЫЙ СЕРВИС:

   1. GOOGLE ANALYTICS (GA4)
      → analytics.google.com → создай Property → скопируй G-XXXXXXXXXX
      → вставь в index.html вместо G-XXXXXXXXXX

   2. ALGOLIA
      → algolia.com → бесплатный аккаунт → создай Index "atakama_products"
      → скопируй App ID и Search-Only API Key ниже
      → заполняй индекс через Algolia Dashboard или их API при создании товара

   3. EMAILJS
      → emailjs.com → бесплатный аккаунт → Add Service (Gmail/Outlook)
      → Create Email Template (переменные: {{to_email}}, {{subject}}, {{message}})
      → скопируй Public Key, Service ID, Template ID ниже

   4. HCAPTCHA
      → hcaptcha.com → бесплатный аккаунт → Add new site
      → скопируй Site Key ниже

   5. NOVU
      → novu.co → бесплатный аккаунт → Create Application
      → скопируй App Identifier ниже

   6. LEAFLET
      → ничего не нужно, работает сразу через OpenStreetMap

================================================================ */

/* ─── КЛЮЧИ СЕРВИСОВ (замени на свои) ─── */
const ALGOLIA_APP_ID       = 'BGPHUIMGMG';
const ALGOLIA_SEARCH_KEY   = '45651e5534b15fd7fb00fc46f432cf22'; // публичный, не admin!
const ALGOLIA_INDEX_NAME   = 'atakama_products';

const EMAILJS_PUBLIC_KEY   = 'jNjmry2BGhh3EUCn4';
const EMAILJS_SERVICE_ID   = 'service_82cyi56';
const EMAILJS_TEMPLATE_ID  = 'template_wt7lmbh';

const HCAPTCHA_SITE_KEY    = 'b88a5564-4b3e-497e-98ba-5f9ce7f07f14';

const NOVU_APP_ID          = 'BuchywRIdPPi';

/* ================================================================
   1. GOOGLE ANALYTICS — трекинг событий
   Функция gtag() уже подключена через тег в index.html.
   Используй gaTrack() везде где нужно отслеживать действие.
================================================================ */
function gaTrack(eventName, params = {}) {
  if (typeof gtag !== 'function') return;
  gtag('event', eventName, params);
}

/* Пример вызовов (уже встроены ниже в нужных местах):
   gaTrack('view_item',    { item_id: p.id, item_name: p.title, value: p.price });
   gaTrack('add_to_cart',  { item_id: p.id, item_name: p.title, value: p.price });
   gaTrack('sign_up',      { method: 'email' });
   gaTrack('login',        { method: 'email' });
   gaTrack('search',       { search_term: query });
   gaTrack('place_bid',    { item_id: p.id, value: bid });
*/

/* ================================================================
   2. ALGOLIA — мгновенный поиск с опечатками
================================================================ */
let _algoliaClient = null;
let _algoliaIndex  = null;
let _algoliaDebounce = null;

function initAlgolia() {
  if (ALGOLIA_APP_ID.includes('ТВОЙ')) return; // ключи не заданы
  try {
    _algoliaClient = algoliasearch(ALGOLIA_APP_ID, ALGOLIA_SEARCH_KEY);
    _algoliaIndex  = _algoliaClient.initIndex(ALGOLIA_INDEX_NAME);
    /* Показываем поле Algolia и скрываем стандартный поиск */
    const wrap = document.getElementById('algolia-search-wrap');
    if (wrap) wrap.style.display = 'flex';
    console.log('[Algolia] инициализирован');
  } catch(e) {
    console.warn('[Algolia] ошибка инициализации:', e.message);
  }
}

function algoliaSearch(query) {
  clearTimeout(_algoliaDebounce);
  const resultsBox = document.getElementById('algolia-results');
  if (!query || query.length < 2) {
    if (resultsBox) resultsBox.style.display = 'none';
    return;
  }

  gaTrack('search', { search_term: query }); // GA4 трекинг поиска

  _algoliaDebounce = setTimeout(async () => {
    if (!_algoliaIndex) return;
    try {
      const { hits } = await _algoliaIndex.search(query, {
        hitsPerPage:       8,
        attributesToHighlight: ['title','description'],
        highlightPreTag:   '<b style="color:#ff4444;">',
        highlightPostTag:  '</b>'
      });
      if (!resultsBox) return;
      if (!hits.length) {
        resultsBox.innerHTML = '<div style="padding:10px 14px;color:#555;font-size:13px;">Ничего не найдено 😢</div>';
        resultsBox.style.display = 'block';
        return;
      }
      resultsBox.innerHTML = hits.map(h => {
        const price = h.is_auction ? `СТАВКА: ${h.current_bid}` : h.price;
        const cond  = h.condition === 'НОВЬЕ' ? '#00ff00' : h.condition === 'ИДЕАЛ' ? '#00aaff' : '#ff9900';
        return `<div style="padding:10px 14px;border-bottom:1px dashed #000033;cursor:pointer;transition:.1s;"
          onmouseover="this.style.background='#00002a'" onmouseout="this.style.background=''"
          onclick="algoliaPickResult('${h.objectID}','${(h.title||'').replace(/'/g,'\\\'').substring(0,40)}');document.getElementById('algolia-results').style.display='none'">
          <div style="font-size:14px;font-weight:bold;color:#fff;">${h._highlightResult?.title?.value || h.title}</div>
          <div style="font-size:12px;color:#555;margin-top:2px;">@${h.seller || ''} &nbsp;·&nbsp; <span style="color:${cond};">${h.condition}</span> &nbsp;·&nbsp; ${h.city || ''}</div>
          <div style="font-size:15px;color:#ff4444;font-weight:900;font-family:Tahoma;">${price} ₴</div>
        </div>`;
      }).join('');
      resultsBox.style.display = 'block';
    } catch(e) {
      console.warn('[Algolia] search error:', e.message);
    }
  }, 250);
}

function algoliaPickResult(objectId, title) {
  /* Пробуем найти в локальном массиве, иначе открываем по UUID */
  const localNum = parseInt(objectId);
  const p = isNaN(localNum)
    ? productsDB.find(x => x.id === objectId)
    : productsDB.find(x => x.id === localNum);
  if (p) {
    openProductPage(p.id);
  } else {
    openProductPage(objectId);
  }
  document.getElementById('algolia-input').value = title;
}

/**
 * Добавляет товар в индекс Algolia при создании объявления.
 * Вызывается из submitCreateListing() после INSERT в Supabase.
 */
async function algoliaIndexProduct(product) {
  if (!_algoliaIndex) return;
  try {
    await _algoliaIndex.saveObject({
      objectID:    product.id,
      title:       product.title,
      description: product.desc || product.description || '',
      price:       product.price,
      condition:   product.condition,
      city:        product.city,
      seller:      product.seller || currentUser?.username,
      is_auction:  product.isAuction || product.is_auction || false,
      current_bid: product.currentBid || product.current_bid || null,
      status:      product.status
    });
    console.log('[Algolia] товар добавлен в индекс:', product.id);
  } catch(e) {
    console.warn('[Algolia] indexing error:', e.message);
  }
}

/* Закрываем выпадашку при клике вне */
document.addEventListener('click', e => {
  const wrap = document.getElementById('algolia-search-wrap');
  if (wrap && !wrap.contains(e.target)) {
    const box = document.getElementById('algolia-results');
    if (box) box.style.display = 'none';
  }
});

/* ================================================================
   3. EMAILJS — письма без бэкенда
================================================================ */
function initEmailJS() {
  if (EMAILJS_PUBLIC_KEY.includes('ТВОЙ')) return;
  emailjs.init(EMAILJS_PUBLIC_KEY);
  console.log('[EmailJS] инициализирован');
}

/**
 * Отправляет email через EmailJS.
 * @param {string} toEmail  — кому
 * @param {string} subject  — тема
 * @param {string} message  — текст
 */
async function sendEmail(toEmail, subject, message) {
  if (EMAILJS_PUBLIC_KEY.includes('ТВОЙ')) return;
  try {
    await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, {
      to_email: toEmail,
      subject,
      message,
      from_name: 'ATAKAMA Барахолка'
    });
    console.log('[EmailJS] письмо отправлено на', toEmail);
  } catch(e) {
    console.warn('[EmailJS] ошибка отправки:', e.message);
  }
}

/* Удобные обёртки для конкретных событий */
function emailOnPurchase(sellerEmail, buyerNick, productTitle, price) {
  sendEmail(
    sellerEmail,
    `🛒 Твой лот купили! — ${productTitle}`,
    `Привет!\n\n@${buyerNick} купил(а) твой лот «${productTitle}» за ${price} ₴.\n\nСвяжитесь в личке на ATAKAMA для договорённости о доставке.\n\n— ATAKAMA Барахолка`
  );
}

function emailOnNewBid(sellerEmail, bidderNick, productTitle, bidAmount) {
  sendEmail(
    sellerEmail,
    `🔥 Новая ставка на «${productTitle}»`,
    `@${bidderNick} поставил(а) ${bidAmount} ₴ на твой аукцион «${productTitle}».\n\nЗайди на ATAKAMA чтобы следить за торгами!\n\n— ATAKAMA Барахолка`
  );
}

function emailOnRegister(userEmail, username) {
  sendEmail(
    userEmail,
    '👋 Добро пожаловать на ATAKAMA!',
    `Привет, @${username}!\n\nТвой аккаунт на барахолке ATAKAMA успешно создан.\nТеперь ты можешь продавать шмот, делать ставки и общаться в личке.\n\n— ATAKAMA`
  );
}

/* ================================================================
   4. HCAPTCHA — защита регистрации от ботов
================================================================ */
let _hcaptchaWidgetId = null;

/**
 * Рендерит виджет hCaptcha в элемент с id="hcaptcha-box".
 * Вызывается после того как форма регистрации появилась в DOM.
 */
function renderHcaptcha() {
  if (HCAPTCHA_SITE_KEY.includes('ТВОЙ')) return;
  const box = document.getElementById('hcaptcha-box');
  if (!box || box.dataset.rendered) return;
  box.dataset.rendered = '1';
  try {
    _hcaptchaWidgetId = hcaptcha.render('hcaptcha-box', {
      sitekey: HCAPTCHA_SITE_KEY,
      theme:   'dark',
      size:    'normal',
      callback: (token) => { console.log('[hCaptcha] решена'); }
    });
  } catch(e) {
    console.warn('[hCaptcha] render error:', e.message);
  }
}

/**
 * Возвращает токен hCaptcha или null если виджет не инициализирован.
 */
function getHcaptchaToken() {
  if (HCAPTCHA_SITE_KEY.includes('ТВОЙ')) return 'BYPASS_DEV';
  try {
    return hcaptcha.getResponse(_hcaptchaWidgetId) || null;
  } catch(e) { return null; }
}

/* ================================================================
   5. NOVU — in-app уведомления
================================================================ */
function initNovu() {
  if (NOVU_APP_ID.includes('ТВОЙ') || !currentUser?.id) return;
  try {
    novuWidget.init(NOVU_APP_ID, {
      unseenBadgeSelector: '#novu-mount',
      bellSelector:        '#novu-mount',
      subscriberId:        currentUser.id,
      subscriberHash:      '', // если включён HMAC — вставь сюда хэш с бэкенда
      theme: {
        general:    { color: '#ffffff', background: '#02020a' },
        header:     { badgeColor: '#ff0000', badgeTextColor: '#ffffff' },
        popoverArrow: { enable: false }
      },
      i18n: {
        lastSeenDateString:    'Последний визит',
        markAllAsRead:         'Прочитать все',
        noNotificationsTitle:  'Уведомлений нет',
        noNotificationsBody:   'Сюда придут уведы о ставках и покупках'
      }
    });
    console.log('[Novu] инициализирован для', currentUser.username);
  } catch(e) {
    console.warn('[Novu] init error:', e.message);
  }
}

/* ================================================================
   6. LEAFLET — карта продавца на детальной странице товара
================================================================ */

/** Кэш координат городов чтобы не долбить геокодер каждый раз */
const _cityCoordCache = {};

/** Текущий экземпляр карты Leaflet (чтобы destroy при смене товара) */
let _leafletMap = null;

/**
 * Геокодирует город через бесплатный Nominatim API (OpenStreetMap).
 * @param {string} cityName
 * @returns {Promise<{lat,lon}|null>}
 */
async function geocodeCity(cityName) {
  if (!cityName || cityName === '—') return null;
  if (_cityCoordCache[cityName]) return _cityCoordCache[cityName];
  try {
    const res  = await fetch(
      `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(cityName)}&format=json&limit=1`,
      { headers: { 'Accept-Language': 'ru,uk' } }
    );
    const data = await res.json();
    if (!data.length) return null;
    const coords = { lat: parseFloat(data[0].lat), lon: parseFloat(data[0].lon) };
    _cityCoordCache[cityName] = coords;
    return coords;
  } catch(e) {
    console.warn('[Leaflet] geocode error:', e.message);
    return null;
  }
}

/**
 * Рисует Leaflet карту в div#product-map.
 * Вызывается из _openProductPageBase() после рендера HTML.
 * @param {string} cityName  — город продавца
 * @param {string} sellerNick
 */
async function renderProductMap(cityName, sellerNick) {
  const mapEl = document.getElementById('product-map');
  if (!mapEl) return;

  /* Уничтожаем старую карту если была */
  if (_leafletMap) {
    _leafletMap.remove();
    _leafletMap = null;
  }

  const coords = await geocodeCity(cityName);
  if (!coords) {
    mapEl.innerHTML = '<div style="color:#555;font-size:13px;text-align:center;padding:20px;">📍 Местоположение не указано</div>';
    return;
  }

  /* Инициализируем карту */
  _leafletMap = L.map('product-map', {
    center:     [coords.lat, coords.lon],
    zoom:       11,
    zoomControl: true,
    scrollWheelZoom: false  /* не мешает скроллу страницы */
  });

  /* Тёмный тайл-сервер Carto — отлично вписывается в тёмную тему */
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    attribution: '© <a href="https://carto.com/">CARTO</a> © <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    subdomains:  'abcd',
    maxZoom:     19
  }).addTo(_leafletMap);

  /* Кастомный маркер в стиле сайта */
  const markerIcon = L.divIcon({
    className: '',
    html: `<div style="
      width:36px;height:36px;
      background:#ff0000;
      border:3px solid #fff;
      border-radius:50% 50% 50% 0;
      transform:rotate(-45deg);
      box-shadow:0 0 12px rgba(255,0,0,.7);
    "></div>`,
    iconSize:   [36, 36],
    iconAnchor: [18, 36]
  });

  L.marker([coords.lat, coords.lon], { icon: markerIcon })
    .addTo(_leafletMap)
    .bindPopup(`
      <b style="color:#ff0000;font-family:Impact;font-size:16px;">@${sellerNick}</b><br>
      <span style="font-size:13px;">📍 ${cityName}</span>
    `, { maxWidth: 160 })
    .openPopup();

  /* Плавно подгоняем вид под маркер */
  setTimeout(() => { _leafletMap.invalidateSize(); }, 100);

  gaTrack('view_map', { seller: sellerNick, city: cityName }); // GA4
}

/* ================================================================
   ПАТЧИ НА СУЩЕСТВУЮЩИЕ ФУНКЦИИ
   Встраиваем вызовы новых сервисов в уже написанные функции.
================================================================ */

/* ── Патч tryRegister: добавляем проверку hCaptcha + GA + EmailJS ── */
const _origTryRegister = tryRegister;
tryRegister = async function() {
  /* Проверяем капчу */
  const token = getHcaptchaToken();
  if (!token) return showSystemMessage('Стоп!', 'Пройди проверку капчи ниже формы! 🤖');

  /* Вызываем оригинальную функцию */
  await _origTryRegister();

  /* Если регистрация прошла — GA4 + приветственный email */
  if (currentUser) {
    gaTrack('sign_up', { method: 'email' });
    const email = document.getElementById('reg-email')?.value || '';
    if (email) emailOnRegister(email, currentUser.username);
  }
};

/* ── Патч tryLogin: GA4 трекинг ── */
const _origTryLogin = tryLogin;
tryLogin = async function() {
  await _origTryLogin();
  if (currentUser) {
    gaTrack('login', { method: 'email' });
    initNovu(); // запускаем Novu после входа
  }
};

/* ── Патч submitCreateListing: добавляем индексацию в Algolia ── */
const _origSubmitCreateListing = submitCreateListing;
submitCreateListing = async function() {
  await _origSubmitCreateListing();
  /* Индексируем последний добавленный товар в Algolia */
  if (productsDB.length > 0) {
    await algoliaIndexProduct(productsDB[0]);
  }
};

/* ── Патч addToCart: GA4 трекинг ── */
const _origAddToCart = addToCart;
addToCart = function(item) {
  _origAddToCart(item);
  const p = productsDB.find(x => x.title === item);
  gaTrack('add_to_cart', {
    item_id:   p?.id   || item,
    item_name: p?.title || item,
    value:     p?.price || 0,
    currency:  'UAH'
  });
};

/* ── Патч placeBid: GA4 + EmailJS уведомление продавцу ── */
const _origPlaceBid = placeBid;
placeBid = function(id) {
  const p = productsDB.find(x => x.id === id);
  const prevBid = p?.currentBid || 0;
  _origPlaceBid(id);
  const newBid = p?.currentBid || 0;
  if (newBid > prevBid && currentUser) {
    gaTrack('place_bid', { item_id: id, value: newBid, currency: 'UAH' });
    /* EmailJS продавцу (если у него есть email в usersDB) */
    const sellerProfile = Object.values(usersDB).find(u => u.username === p?.seller);
    if (sellerProfile?.email) {
      emailOnNewBid(sellerProfile.email, currentUser.username, p.title, newBid);
    }
  }
};

/* ── Патч _openProductPageBase: GA4 view_item + Leaflet карта ── */
const _origOpenProductPageBase = _openProductPageBase;
_openProductPageBase = async function(id) {
  await _origOpenProductPageBase(id);
  const p = productsDB.find(x => x.id === id);
  if (p) {
    gaTrack('view_item', {
      item_id:   p.id,
      item_name: p.title,
      value:     p.price,
      currency:  'UAH'
    });
    /* Рисуем карту если есть город */
    if (p.city && p.city !== '—') {
      await renderProductMap(p.city, p.seller);
    }
  }
};

/* ── Патч renderSidebarAuth: после рендера добавляем hCaptcha ── */
const _origRenderSidebarAuth = renderSidebarAuth;
renderSidebarAuth = function() {
  _origRenderSidebarAuth();
  /* Небольшая задержка чтобы DOM успел обновиться */
  setTimeout(renderHcaptcha, 100);
};

/* ── Патч toggleRegForm: рендерим капчу при открытии формы ── */
const _origToggleRegForm = toggleRegForm;
toggleRegForm = function() {
  _origToggleRegForm();
  setTimeout(renderHcaptcha, 150);
};

/* ===== ИНИЦИАЛИЗАЦИЯ ===== */
document.addEventListener('DOMContentLoaded', async () => {
  /* Проверяем сессию при загрузке */
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.user) {
    const { data: profile } = await supabase
      .from('users')
      .select('*')
      .eq('id', session.user.id)
      .single();
    if (profile) {
      currentUserProfile = profile;
      currentUser = { id: profile.id, username: profile.username, email: profile.email };
      usersDB[profile.username] = {
        regDate:     profile.created_at ? new Date(profile.created_at).toLocaleDateString('ru') : '—',
        karma:       profile.karma || 0,
        subbed:      false, voted: 0, verified: false,
        city:        profile.city || '—',
        bio:         profile.bio  || '',
        nickColor:   '#ffffff', avatarColor: '#00aaff',
        avatar:      profile.avatar_url || null,
        reviews:     []
      };
    }
  }

  renderSidebarAuth();
  renderNotifList();
  renderActivityFeed();
  renderChatList();
  applyFilters();

  /* Инициализируем внешние сервисы */
  initAlgolia();
  initEmailJS();
  if (currentUser) initNovu();

  document.addEventListener('click', e => {
    const panel = document.getElementById('notif-panel');
    if (!panel.contains(e.target) && !e.target.closest('.notif-wrapper')) panel.classList.remove('open');
  });
});
