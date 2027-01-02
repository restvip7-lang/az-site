// Every goal the site reports to Yandex Metrika, Google Analytics 4 and Vercel Analytics, with the same id
// everywhere. The counters only need a goal of the type «JavaScript-событие» (GA4: a key event) with this id.
// The list is also what the analytics plan describes; change both together.

/** Where a lead form stands; each place has its own goal, lead_<form>, besides the common «lead». */
export const LEAD_FORMS = {
  object: "Заявка со страницы объекта",
  catalog: "Заявка из каталога и подборок",
  selection: "Заявка на подбор (главная)",
  citizenship: "Заявка: гражданство Турции",
  service: "Заявка со страницы услуги",
  article: "Заявка из статьи блога",
  guide: "Заявка из справочника покупателя",
  kazakhstan: "Заявка со страницы для Казахстана",
  iran: "Заявка со страницы для иранцев",
  germany: "Заявка со страницы для Германии",
  contacts: "Заявка со страницы контактов",
  reviews: "Заявка со страницы отзывов",
  leader: "Обращение к руководителю",
  transfer: "Заявка на трансфер",
  quick: "Заявка из нижней панели «Написать» (телефон)",
} as const;
export type LeadFormKind = keyof typeof LEAD_FORMS;

export type GoalGroup = "lead" | "contact" | "micro";

export const GOALS = {
  // Leads: the main conversions for Direct and Google Ads.
  lead: { group: "lead", name: "Заявка: любая форма", when: "Любая форма сайта отправлена и сохранена." },
  ...(Object.fromEntries(
    Object.entries(LEAD_FORMS).map(([k, name]) => [`lead_${k}`, { group: "lead", name, when: "Форма в этом месте отправлена и сохранена." }]),
  ) as Record<`lead_${LeadFormKind}`, { group: "lead"; name: string; when: string }>),
  // Contacts: the visitor chose to write or call instead of the form.
  contact: { group: "contact", name: "Связь: WhatsApp, Telegram, звонок или почта", when: "Клик по любой из ссылок связи ниже." },
  whatsapp_click: { group: "contact", name: "Клик по WhatsApp", when: "Ссылка wa.me или api.whatsapp.com, в том числе плавающая кнопка." },
  telegram_click: { group: "contact", name: "Клик по Telegram", when: "Ссылка t.me." },
  phone_click: { group: "contact", name: "Клик по телефону", when: "Ссылка tel: (на телефоне сразу звонок)." },
  email_click: { group: "contact", name: "Клик по e-mail", when: "Ссылка mailto:." },
  // Interest: for audiences, retargeting and for teaching Direct while leads are few.
  form_start: { group: "micro", name: "Начал заполнять форму", when: "Первый ввод в форму заявки (раз за визит на форму)." },
  job_application: { group: "micro", name: "Отклик на вакансию", when: "Форма на странице «Вакансии» отправлена и сохранена. Это не заявка покупателя." },
  alert_subscribe: { group: "micro", name: "Подписка на новые объекты", when: "Форма подписки отправлена: человек получит письмо, чтобы её подтвердить." },
  lead_error: { group: "micro", name: "Заявка не отправилась", when: "Сервер не принял форму: смотреть, если растёт." },
  object_view: { group: "micro", name: "Просмотр объекта", when: "Открыта страница объекта или новостройки." },
  gallery_open: { group: "micro", name: "Фото объекта на весь экран", when: "Открыта полноэкранная галерея." },
  favorite_add: { group: "micro", name: "Добавил в избранное", when: "Нажато сердечко." },
  cost_calc: { group: "micro", name: "Посчитал расходы на покупку", when: "Изменено любое поле калькулятора расходов." },
  installment_calc: { group: "micro", name: "Посчитал рассрочку", when: "Сдвинут ползунок калькулятора рассрочки." },
  object_pdf: { group: "micro", name: "Скачал презентацию объекта", when: "Клик по кнопке «Скачать PDF» на странице объекта." },
  map_open: { group: "micro", name: "Открыл карту", when: "Клик по ссылке на Google или Яндекс Карты или по кнопке «Показать на карте»." },
  catalog_filter: { group: "micro", name: "Фильтр каталога", when: "Изменён фильтр или сортировка в каталоге." },
  ai_search: { group: "micro", name: "Поиск словами (ИИ)", when: "Запрос в поиске на главной." },
  district_compare: { group: "micro", name: "Сравнение районов", when: "Включён фильтр или сортировка в сравнении районов." },
  budget_calc: { group: "micro", name: "Подобрал по бюджету", when: "Изменён бюджет или фильтр в подборе по бюджету на страницах цен и Казахстана." },
  not_found: { group: "micro", name: "Ошибка 404: страница показана", when: "Открыта страница «Страница не найдена»." },
  not_found_next: { group: "micro", name: "Ошибка 404: пошёл дальше по сайту", when: "После страницы 404 открыта другая страница сайта: через поиск, кнопки, меню или эксклюзивы." },
  not_found_exclusive: { group: "micro", name: "Ошибка 404: открыл эксклюзив", when: "Со страницы 404 открыт эксклюзивный объект или список эксклюзивов." },
  currency_switch: { group: "micro", name: "Сменил валюту", when: "Переключатель валюты цен." },
} as const;

export type Goal = keyof typeof GOALS;
