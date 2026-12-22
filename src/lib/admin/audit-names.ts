// Names of the journal's actions, shared by the journal page and the security notifications.

export const ACTIONS: Record<string, string> = {
  login: "Вход",
  login_failed: "Неверный пароль",
  logout: "Выход",
  setup: "Создал первого владельца",
  recover: "Восстановил вход владельца",
  invite_accept: "Задал пароль по ссылке",
  confirm: "Подтвердил паролем",
  confirm_failed: "Неверный пароль при подтверждении",
  password_change: "Сменил свой пароль",
  sessions_end: "Завершил входы",
  second_failed: "Неверный второй шаг",
  second_add: "Добавил способ второго шага",
  second_remove: "Убрал способ второго шага",
  second_reset: "Сбросил второй шаг сотрудника",
  staff_add: "Добавил сотрудника",
  staff_update: "Изменил сотрудника",
  staff_link: "Выдал ссылку для входа",
  staff_delete: "Закрыл доступ",
  object_create: "Добавил объект",
  object_update: "Изменил объект",
  object_delete: "Удалил объект",
  objects_import: "Перенёс объекты с azpo.ru",
  article_create: "Добавил статью",
  article_update: "Изменил статью",
  article_delete: "Удалил статью",
  blog_import: "Перенёс статьи блога",
  seo_save: "Изменил SEO-текст",
  seo_delete: "Удалил SEO-текст",
  redirect_save: "Добавил редирект",
  redirect_delete: "Удалил редирект",
  lead_status: "Сменил статус заявки",
  ai_settings: "Изменил настройки ИИ",
  ai_key_set: "Вставил ключ ИИ",
  ai_key_delete: "Удалил ключ ИИ",
  notify_recipient_add: "Добавил получателя уведомлений",
  notify_recipient_remove: "Убрал получателя уведомлений",
  notify_settings: "Изменил, кто что получает",
  notify_token_set: "Вставил токен Telegram-бота",
  notify_token_delete: "Удалил токен Telegram-бота",
  notify_mail_set: "Настроил почту для уведомлений",
  news_source_add: "Добавил источник новостей",
  news_source_remove: "Убрал источник новостей",
  news_settings: "Изменил настройки ИИ-новостей",
  news_fill: "Пополнил очередь ИИ-новостей",
};
/** Groups for the "Что" filter; a single action can be picked too. */
export const GROUPS: [string, string, string[]][] = [
  ["security", "Безопасность (важное)", []],
  ["signin", "Входы и выходы", ["login", "login_failed", "logout", "second_failed", "confirm", "confirm_failed", "sessions_end"]],
  ["staff", "Сотрудники и доступы", ["staff_add", "staff_update", "staff_link", "staff_delete", "second_add", "second_remove", "second_reset", "password_change", "invite_accept", "setup", "recover"]],
  ["objects", "Объекты", ["object_create", "object_update", "object_delete", "objects_import"]],
  ["articles", "Статьи", ["article_create", "article_update", "article_delete", "blog_import", "news_source_add", "news_source_remove", "news_settings", "news_fill"]],
  ["seo", "SEO и редиректы", ["seo_save", "seo_delete", "redirect_save", "redirect_delete"]],
  ["leads", "Заявки", ["lead_status"]],
  ["settings", "Настройки", ["ai_settings", "ai_key_set", "ai_key_delete", "notify_recipient_add", "notify_recipient_remove", "notify_settings", "notify_token_set", "notify_token_delete", "notify_mail_set"]],
];
export const ALERT = new Set(["login_failed", "confirm_failed", "second_failed", "second_reset", "recover", "staff_add", "staff_delete", "staff_link", "sessions_end", "ai_key_set", "ai_key_delete",
  "notify_recipient_add", "notify_recipient_remove", "notify_settings", "notify_token_set", "notify_token_delete", "notify_mail_set"]);

/** Sent at once to everyone who gets «Безопасность»: rare actions that change who can get in or where data goes.
 * Wrong passwords are left out: one mistyped password would wake everybody up. */
export const NOTIFY_SECURITY = new Set([
  "recover", "staff_add", "staff_delete", "staff_link", "second_reset", "setup",
  "ai_key_set", "ai_key_delete",
  "notify_recipient_add", "notify_recipient_remove", "notify_settings", "notify_token_set", "notify_token_delete", "notify_mail_set",
]);
