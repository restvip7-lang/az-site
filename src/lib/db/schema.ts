// Schema migrations, applied in order and recorded in schema_meta.version. Never edit a shipped step: add a new one.
// A step is SQL text, or a function for steps that insert data (it runs inside the same transaction).
import type { TransactionSql } from "postgres";
import guides from "@/content/area-guides.json";
import guideFixes from "@/content/area-guides-fixes.json";
import oldBlog from "@/content/old-blog.json";
import { LAWS_2026, MOVE_TO_LAWS } from "@/content/laws-2026";
import { LAWS_2026_MORE } from "@/content/laws-2026-more";
import { seedOffice, teamSeed } from "@/lib/content";
import { officeOfText } from "@/lib/offices";

export type Migration = string | ((tx: TransactionSql) => Promise<unknown>);

export const MIGRATIONS: Migration[] = [
  `
  create table staff (
    id serial primary key,
    email text not null unique,
    name text not null,
    password_hash text not null,
    role text not null default 'editor' check (role in ('owner', 'editor')),
    created_at timestamptz not null default now()
  );

  create table sessions (
    token_hash text primary key,
    staff_id int not null references staff(id) on delete cascade,
    expires_at timestamptz not null
  );

  -- Failed sign-ins, to slow down password guessing.
  create table login_failures (
    email text not null,
    at timestamptz not null default now()
  );
  create index login_failures_email_at on login_failures (email, at);

  -- Objects added in the admin. Ids start at 900001 so they never meet ids of the AZPO catalogue API.
  create sequence objects_id_seq start 900001;
  create table objects (
    id int primary key default nextval('objects_id_seq'),
    published boolean not null default false,
    is_project boolean not null default false,
    title text not null,
    developer text,
    city text not null,
    district text,
    type text not null,
    bed_min int not null default 0,
    bed_max int not null default 0,
    bathrooms int,
    area int,
    price numeric,
    price_max numeric,
    currency text not null default 'EUR' check (currency in ('EUR', 'USD')),
    tags text[] not null default '{}',
    description text,
    facts jsonb not null default '{}',
    photos text[] not null default '{}',
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
  );
  alter sequence objects_id_seq owned by objects.id;

  create table articles (
    id serial primary key,
    category text not null check (category in ('laws', 'area-guides', 'news')),
    slug text not null,
    title text not null,
    excerpt text,
    body text not null default '',
    cover text,
    author text,
    seo_title text,
    seo_description text,
    published boolean not null default false,
    published_at timestamptz,
    source_url text,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now(),
    unique (category, slug)
  );

  create table seo_pages (
    path text primary key,
    title text,
    description text,
    h1 text,
    intro text,
    noindex boolean not null default false,
    updated_at timestamptz not null default now()
  );

  create table redirects (
    from_path text primary key,
    to_path text not null,
    created_at timestamptz not null default now()
  );
  `,

  // Articles can name the district (or city) they are about: "alanya/mahmutlar".
  `alter table articles add column if not exists geo text;`,

  // District guides for Alanya, written for Kleo Homes and adapted for AZPO (src/content/area-guides.json).
  // Inserted once; after that they are ordinary articles, edited or deleted in the admin.
  async (tx) => {
    const now = Date.now();
    for (const [i, g] of guides.entries()) {
      // One minute apart, so the list keeps the order of the coast (west to east).
      const at = new Date(now - i * 60_000);
      await tx`
        insert into articles (category, slug, title, excerpt, body, cover, author, seo_title, seo_description, published, published_at, geo)
        values ('area-guides', ${g.slug}, ${g.title}, ${g.excerpt}, ${g.body}, ${g.cover}, 'AZPO Estate', ${g.seo_title}, ${g.seo_description}, true, ${at}, ${g.geo})
        on conflict (category, slug) do nothing`;
    }
  },

  // The guides rewritten in AZPO's own words (the first texts repeated the Kleo Homes site word for word).
  // Only guides nobody has edited in the admin yet: their updated_at still equals created_at.
  async (tx) => {
    for (const g of guides) {
      await tx`
        update articles set excerpt = ${g.excerpt}, body = ${g.body}, seo_description = ${g.seo_description}, updated_at = now()
        where category = 'area-guides' and slug = ${g.slug} and updated_at = created_at`;
    }
  },

  // Price statements in the guides brought in line with the AZPO catalogue. A plain text replace: a phrase
  // somebody has already rewritten in the admin is left alone, and a fix that is already there is skipped.
  async (tx) => {
    for (const f of guideFixes) {
      if (!["body", "excerpt", "seo_description"].includes(f.field)) throw new Error(`Unexpected field ${f.field}`);
      const col = tx(f.field);
      await tx`
        update articles set ${col} = replace(${col}, ${f.from}, ${f.to}), updated_at = now()
        where category = 'area-guides' and slug = ${f.slug} and position(${f.from} in ${col}) > 0 and position(${f.to} in ${col}) = 0`;
    }
  },

  // Objects get every field of the AZPO catalogue (so its objects can be moved into the admin and edited there):
  // several types, ranges, floor, distances with units, infrastructure, views, heating, layouts, map link.
  // The free-form "facts" move into their own columns. An empty bedroom count now means "unknown".
  // objects_removed remembers deleted catalogue objects, so neither the import nor the live catalogue brings them back.
  `
  alter table objects
    add column if not exists source text,
    add column if not exists types text[] not null default '{}',
    add column if not exists layouts text[] not null default '{}',
    add column if not exists bathrooms_max int,
    add column if not exists area_max int,
    add column if not exists floor int,
    add column if not exists floors int,
    add column if not exists year int,
    add column if not exists furnished boolean not null default false,
    add column if not exists installments text,
    add column if not exists dist_sea numeric,
    add column if not exists dist_sea_unit text not null default 'm' check (dist_sea_unit in ('m', 'km')),
    add column if not exists dist_airport numeric,
    add column if not exists dist_airport_unit text not null default 'km' check (dist_airport_unit in ('m', 'km')),
    add column if not exists dist_hospital numeric,
    add column if not exists dist_hospital_unit text not null default 'km' check (dist_hospital_unit in ('m', 'km')),
    add column if not exists dist_shopping numeric,
    add column if not exists dist_shopping_unit text not null default 'm' check (dist_shopping_unit in ('m', 'km')),
    add column if not exists features text[] not null default '{}',
    add column if not exists views text[] not null default '{}',
    add column if not exists heating text[] not null default '{}',
    add column if not exists map_url text;

  update objects set
    types = array[type],
    year = substring(facts->>'year' from '\\d{4}')::int,
    floors = substring(facts->>'floors' from '\\d+')::int,
    furnished = coalesce(facts->>'furniture', '') ~* '^\\s*с мебел',
    installments = nullif(trim(facts->>'installments'), ''),
    dist_sea = replace(substring(facts->>'sea' from '\\d+(?:[.,]\\d+)?'), ',', '.')::numeric,
    dist_sea_unit = case when facts->>'sea' ~* 'км' then 'km' else 'm' end,
    dist_airport = replace(substring(facts->>'airport' from '\\d+(?:[.,]\\d+)?'), ',', '.')::numeric,
    dist_airport_unit = case when facts->>'airport' ~* '(^|\\d|\\s)м\\s*$' then 'm' else 'km' end;

  alter table objects alter column bed_min drop not null, alter column bed_min drop default;
  alter table objects drop column type, drop column facts;
  create index if not exists objects_published on objects (published);

  create table if not exists objects_removed (
    id int primary key,
    removed_at timestamptz not null default now()
  );
  `,
  // 7: the "Просмотр" role (sees the admin, changes nothing).
  `
  alter table staff drop constraint if exists staff_role_check;
  alter table staff add constraint staff_role_check check (role in ('owner', 'editor', 'viewer'));
  `,
  // 8: requests from the site's forms ("заявки"), so a lead is never lost when WhatsApp doesn't open.
  `
  create table if not exists leads (
    id serial primary key,
    created_at timestamptz not null default now(),
    name text not null,
    phone text not null,
    message text,
    context text,
    page text,
    lang text,
    ip_hash text,
    status text not null default 'new' check (status in ('new', 'in_work', 'done', 'spam')),
    notified boolean not null default false
  );
  create index if not exists leads_created on leads (created_at desc);
  create index if not exists leads_ip_at on leads (ip_hash, created_at);
  `,
  // 9: sold objects keep their page (a "Продано" banner and similar objects instead of a 404), and a deleted
  // object leaves its place, so its old URL can lead to the listing of its district.
  `
  alter table objects add column if not exists sold_at timestamptz;
  alter table objects_removed
    add column if not exists city text,
    add column if not exists district text,
    add column if not exists types text[];
  `,
  // 10: English version of an object (spec 4.3): its English page is indexed only with an English description.
  `
  alter table objects
    add column if not exists title_en text,
    add column if not exists description_en text;
  `,
  // 11: the posts of the old azpo.ru blog (/ru/blog/, WordPress) in the news section, with 301s from their old
  // addresses and from the old blog's category and tag pages.
  async (tx) => {
    for (const a of oldBlog) {
      await tx`
        insert into articles (category, slug, title, excerpt, body, cover, author, seo_title, seo_description, published, published_at, source_url)
        values ('news', ${a.slug}, ${a.title}, ${a.excerpt}, ${a.body}, ${a.cover}, 'AZPO Estate', ${a.seo_title}, ${a.seo_description}, true, ${new Date(a.published_at)}, ${`https://azpo.ru${a.from}`})
        on conflict (category, slug) do nothing`;
      await tx`insert into redirects (from_path, to_path) values (${a.from.toLowerCase()}, ${`/ru/blog/news/${a.slug}/`}) on conflict (from_path) do nothing`;
    }
    const old = ["category/турция", "category/анкара", "category/анталья", "category/белек", "category/бодрум", "category/измир", "category/мерсин", "category/стамбул", "category/фетхие", "category/uncategorized", "tag/design", "tag/development", "tag/life-style", "tag/web-design"];
    for (const p of old) await tx`insert into redirects (from_path, to_path) values (${`/ru/blog/${p}/`}, '/ru/blog/news/') on conflict (from_path) do nothing`;
  },
  // 12: the "Менеджер" role (objects only, as the managers' accounts on azpo.ru) and one-time invitation links
  // with which a new staff member sets their own password.
  `
  alter table staff drop constraint if exists staff_role_check;
  alter table staff add constraint staff_role_check check (role in ('owner', 'editor', 'manager', 'viewer'));
  alter table staff
    add column if not exists invite_hash text,
    add column if not exists invite_expires timestamptz;
  `,
  // 13: sign-ins end after hours without activity and carry the address and browser they came from;
  // staff changes need the password again; a journal of sign-ins and changes for the owner.
  `
  alter table sessions
    add column if not exists id bigserial,
    add column if not exists created_at timestamptz not null default now(),
    add column if not exists last_seen timestamptz not null default now(),
    add column if not exists confirmed_at timestamptz,
    add column if not exists ip text,
    add column if not exists agent text;
  create unique index if not exists sessions_id on sessions (id);
  create table if not exists audit_log (
    id bigserial primary key,
    at timestamptz not null default now(),
    staff_id int references staff(id) on delete set null,
    who text not null,
    action text not null,
    target text,
    ip text
  );
  create index if not exists audit_log_at on audit_log (at desc);
  create index if not exists audit_log_staff on audit_log (staff_id, at desc);
  `,
  // 14: the second step of signing in: a code from an authenticator app or a passkey. Everyone signs in again.
  `
  alter table staff
    add column if not exists totp_secret text,
    add column if not exists totp_last bigint not null default 0;
  alter table sessions
    add column if not exists challenge text,
    add column if not exists new_secret text;
  create table if not exists passkeys (
    id text primary key,
    staff_id int not null references staff(id) on delete cascade,
    public_key bytea not null,
    counter bigint not null default 0,
    transports text,
    name text,
    created_at timestamptz not null default now(),
    last_used timestamptz
  );
  create index if not exists passkeys_staff on passkeys (staff_id);
  create table if not exists login_pending (
    token_hash text primary key,
    staff_id int not null references staff(id) on delete cascade,
    expires_at timestamptz not null,
    challenge text,
    new_secret text,
    tries int not null default 0
  );
  delete from sessions;
  `,
  // 15: settings of the admin (the AI first), secrets such as API keys stored encrypted, and a log of AI requests.
  `
  create table if not exists settings (
    key text primary key,
    value jsonb not null,
    updated_at timestamptz not null default now(),
    updated_by int references staff(id) on delete set null
  );
  create table if not exists secrets (
    name text primary key,
    sealed text not null,
    fp text not null,
    hint text,
    updated_at timestamptz not null default now(),
    updated_by int references staff(id) on delete set null
  );
  create table if not exists ai_log (
    id bigserial primary key,
    at timestamptz not null default now(),
    staff_id int references staff(id) on delete set null,
    task text not null,
    provider text not null,
    model text not null,
    input_tokens int not null default 0,
    output_tokens int not null default 0,
    ms int not null default 0,
    ok boolean not null,
    error text
  );
  create index if not exists ai_log_at on ai_log (at desc);
  `,
  // 16: protection of the lead forms from bots: each form ticket counts once, and a lead marked as spam says why.
  `
  alter table leads
    add column if not exists nonce text,
    add column if not exists flag text;
  create unique index if not exists leads_nonce on leads (nonce) where nonce is not null;
  `,
  // 17: notifications sent (Telegram, e-mail), so that the owner sees what did not arrive and why.
  `
  create table if not exists notify_log (
    id bigserial primary key,
    at timestamptz not null default now(),
    event text not null,
    channel text not null,
    address text not null,
    ok boolean not null,
    error text
  );
  create index if not exists notify_log_at on notify_log (at desc);
  `,
  // 18: AI news. What the sources offered (each item considered once), the queue of written news, and the daily runs.
  `
  alter table articles
    add column if not exists queued_at timestamptz,
    add column if not exists ai_note text;
  create table if not exists news_items (
    id bigserial primary key,
    source text not null,
    url text not null unique,
    title text not null,
    summary text,
    published_at timestamptz,
    found_at timestamptz not null default now(),
    status text not null default 'new' check (status in ('new', 'used', 'skipped'))
  );
  create index if not exists news_items_found on news_items (found_at desc);
  create table if not exists news_runs (
    id bigserial primary key,
    at timestamptz not null default now(),
    trigger text not null,
    day date,
    found int not null default 0,
    written int not null default 0,
    published text,
    problems text,
    finished_at timestamptz
  );
  create unique index if not exists news_runs_day on news_runs (day) where trigger = 'cron';
  `,
  // 19: the admin's language each staff member chose (ru, tr or en); empty means Russian.
  `alter table staff add column if not exists lang text;`,
  // 20: where the visitor came from (UTM tags, ad click ids, referring site, Metrika / GA visitor ids).
  `alter table leads add column if not exists source jsonb;`,
  // 21: object 147's starting price was entered without the thousands (450 instead of 450 000).
  `update objects set price = 450000, updated_at = now() where id = 147 and price = 450;`,
  // 22: the old blog's residence permit and purchase guides rewritten for 2026 (only where the imported text was not
  // edited since), and its paperwork articles moved from the news to «Законы и оформление» with 301s.
  async (tx) => {
    for (const a of LAWS_2026) {
      const old = oldBlog.find((o) => o.slug === a.slug);
      if (!old) continue;
      await tx`
        update articles set title = ${a.title}, seo_title = ${a.seo_title}, seo_description = ${a.seo_description},
          excerpt = ${a.excerpt}, body = ${a.body}, updated_at = now()
        where slug = ${a.slug} and body = ${old.body}`;
    }
    for (const slug of MOVE_TO_LAWS) {
      const moved = await tx`
        update articles set category = 'laws'
        where category = 'news' and slug = ${slug}
          and not exists (select 1 from articles where category = 'laws' and slug = ${slug})
        returning id`;
      if (!moved.length) continue;
      const from = `/ru/blog/news/${slug}/`;
      const to = `/ru/blog/laws/${slug}/`;
      await tx`update redirects set to_path = ${to} where to_path = ${from}`;
      await tx`insert into redirects (from_path, to_path) values (${from}, ${to}) on conflict (from_path) do update set to_path = excluded.to_path`;
      await tx`update articles set body = replace(body, ${`](${from})`}, ${`](${to})`}) where strpos(body, ${`](${from})`}) > 0`;
    }
  },
  // 23: the old blog's car import and health insurance articles rewritten for 2026, where nobody has edited them
  // (their text as imported, or with the links that step 22 pointed to «Законы и оформление»).
  async (tx) => {
    const relinked = (body: string) =>
      MOVE_TO_LAWS.reduce((b, s) => b.split(`](/ru/blog/news/${s}/)`).join(`](/ru/blog/laws/${s}/)`), body);
    for (const a of LAWS_2026_MORE) {
      const old = oldBlog.find((o) => o.slug === a.slug);
      if (!old) continue;
      await tx`
        update articles set title = ${a.title}, seo_title = ${a.seo_title}, seo_description = ${a.seo_description},
          excerpt = ${a.excerpt}, body = ${a.body}, updated_at = now()
        where slug = ${a.slug} and title = ${old.title} and body in (${old.body}, ${relinked(old.body)})`;
    }
  },
  // 24: the team shown on the site, edited in the admin («Команда на сайте»); starts with the list from the code.
  async (tx) => {
    await tx`
      create table if not exists team (
        id serial primary key,
        name text not null,
        name_en text not null default '',
        role text not null default '',
        role_en text not null default '',
        photo text not null default '',
        langs text[] not null default '{}',
        phone text,
        sort int not null default 0,
        on_site boolean not null default true,
        on_home boolean not null default false,
        in_form boolean not null default false,
        leader boolean not null default false,
        updated_at timestamptz not null default now()
      )`;
    const [{ n }] = await tx<{ n: number }[]>`select count(*)::int as n from team`;
    if (n === 0) for (const r of teamSeed()) await tx`insert into team ${tx(r)}`;
  },
  // 25: a lead's way to Bitrix24 (crm_*, src/lib/bitrix/queue.ts), its office and people, its cards in Telegram.
  `
  alter table leads drop constraint if exists leads_status_check;
  alter table leads add constraint leads_status_check check (status in ('new', 'in_work', 'showing', 'deal', 'refused', 'done', 'spam'));
  alter table leads
    add column if not exists office text,
    add column if not exists by_turn boolean not null default false,
    add column if not exists status_by text,
    add column if not exists status_at timestamptz,
    add column if not exists crm_state text,
    add column if not exists crm_deal bigint,
    add column if not exists crm_tries int not null default 0,
    add column if not exists crm_next timestamptz,
    add column if not exists crm_error text,
    add column if not exists crm_move boolean not null default false,
    add column if not exists crm_person int,
    add column if not exists crm_name text,
    add column if not exists cards jsonb not null default '[]',
    add column if not exists cards_stale boolean not null default false;
  create index if not exists leads_crm_wait on leads (crm_next) where crm_state = 'wait';
  `,
  // 26: vacancies, edited in the admin, and the applications to them. A résumé is kept in the row itself: the photo
  // folder is public, and here it is saved, backed up and deleted together with the application.
  `
  create table if not exists vacancies (
    id serial primary key,
    slug text not null unique,
    status text not null default 'draft' check (status in ('draft', 'open', 'closed')),
    office text not null default 'alanya' check (office in ('alanya', 'antalya', 'both')),
    employment text not null default 'full' check (employment in ('full', 'part', 'contract', 'intern')),
    title text not null,
    title_en text not null default '',
    schedule text not null default '',
    schedule_en text not null default '',
    salary text not null default '',
    salary_en text not null default '',
    intro text not null default '',
    intro_en text not null default '',
    duties text not null default '',
    duties_en text not null default '',
    wanted text not null default '',
    wanted_en text not null default '',
    terms text not null default '',
    terms_en text not null default '',
    published_at timestamptz,
    created_at timestamptz not null default now(),
    updated_at timestamptz not null default now()
  );
  create table if not exists applications (
    id bigserial primary key,
    created_at timestamptz not null default now(),
    vacancy_id int references vacancies(id) on delete set null,
    vacancy text not null default '',
    name text not null,
    phone text not null,
    email text,
    message text,
    lang text,
    status text not null default 'new' check (status in ('new', 'in_work', 'hired', 'refused', 'spam')),
    flag text,
    notified boolean not null default false,
    consent text not null,
    ip_hash text,
    nonce text,
    file_name text,
    file_type text,
    file_size int,
    file bytea
  );
  create unique index if not exists applications_nonce on applications (nonce) where nonce is not null;
  create index if not exists applications_at on applications (created_at desc);
  `,
  // 27: the office a person of the team works in, for the pages of the offices. Known at once where the job title names it.
  async (tx) => {
    await tx`alter table team add column if not exists office text not null default '' check (office in ('', 'alanya', 'antalya', 'both'))`;
    for (const { id, role } of await tx<{ id: number; role: string }[]>`select id, role from team where office = ''`) {
      const office = officeOfText(role);
      if (office) await tx`update team set office = ${office} where id = ${id}`;
    }
  },
  // 28: everyone else's office, by the starting list.
  async (tx) => {
    for (const { id, photo } of await tx<{ id: number; photo: string }[]>`select id, photo from team where office = ''`) {
      const office = seedOffice(photo);
      if (office) await tx`update team set office = ${office} where id = ${id}`;
    }
  },
  // 29: Elena's surname, photo and office (from Anuar, 28.12.2026).
  `
  update team set name = 'Елена Мирошник', name_en = 'Elena Miroshnik', photo = '/img/about/team/elena-miroshnik.webp', office = 'alanya'
    where photo = '/img/about/team/elena-gecher.webp';
  update staff set name = replace(name, 'Гечер', 'Мирошник') where name like '%Гечер%';
  `,
  // 30: jobs and languages of the Antalya office, and who is on the pages of the offices (from Anuar, 28.12.2026).
  `
  update team set langs = '{ru,tr,ce,en}' where photo = '/img/about/team/muslim.webp';
  update team set langs = '{ru,tr,en}' where photo = '/img/about/team/bahtiyar-akif.webp';
  update team set langs = '{ru,tr,ce}' where photo = '/img/about/team/magomed-ozdomirov.webp';
  update team set langs = '{ru,tr}', role = 'Послепродажный сервис', role_en = 'After-sales service' where photo = '/img/about/team/abdullah-dursun.webp';
  update team set office = 'both' where photo = '/img/about/team/resul.webp';
  update team set office = 'antalya' where photo = '/img/about/team/grigory-lazarev.webp';
  update team set office = '' where photo in ('/img/about/team/ogu.webp', '/img/about/team/empty.webp', '/img/about/team/isa.webp');
  `,
  // 31: the old article about the purchase gives way to the buyer's guide (/ru/guide/), which covers it with the rules of 2026.
  async (tx) => {
    const slug = "protsedura-pokupki-nedvizhimosti-v-turtsii";
    const to = "/ru/guide/";
    await tx`update articles set published = false, updated_at = now() where slug = ${slug}`;
    for (const from of [`/ru/blog/laws/${slug}/`, `/ru/blog/news/${slug}/`]) {
      await tx`update redirects set to_path = ${to} where to_path = ${from}`;
      await tx`insert into redirects (from_path, to_path) values (${from}, ${to}) on conflict (from_path) do update set to_path = excluded.to_path`;
      await tx`update articles set body = replace(body, ${`](${from})`}, ${`](${to})`}) where strpos(body, ${`](${from})`}) > 0`;
    }
  },
  // 32: AZPO exclusives: the object's status (a contract with the owner, or bought by AZPO), until when, its complex,
  // and similar listings of the open market for the price comparison (with the source and the date, for staff only).
  `
  alter table objects
    add column if not exists exclusive text not null default '' check (exclusive in ('', 'contract', 'own')),
    add column if not exists exclusive_until date,
    add column if not exists exclusive_why text,
    add column if not exists complex text,
    add column if not exists market jsonb not null default '[]',
    add column if not exists market_at date;
  -- The old tag stood on every fourth object, developers' projects included: staff mark the real exclusives anew,
  -- and the objects that had it are kept here.
  create table if not exists objects_old_exclusive (id int primary key, tags text[] not null);
  insert into objects_old_exclusive (id, tags) select id, tags from objects where 'Эксклюзив' = any(tags) on conflict (id) do nothing;
  update objects set tags = array_remove(tags, 'Эксклюзив') where 'Эксклюзив' = any(tags);
  `,
  // 33: the old catalogue is switched off (it gave out ids up to 1048), so objects added in the admin continue its numbers.
  // The ones already numbered from 900001 get the next free ones; old_id keeps their earlier links working.
  async (tx) => {
    await tx`alter table objects add column if not exists old_id int unique`;
    let [{ last }] = await tx<{ last: number }[]>`
      select greatest(1048, (select max(id) from objects where id < 900000), (select max(id) from objects_removed where id < 900000))::int as last`;
    for (const { id } of await tx<{ id: number }[]>`select id from objects where id > 900000 order by id`) {
      const [from, to] = [`/id${id}/`, `/id${++last}/`];
      await tx`update objects set id = ${last}, old_id = ${id} where id = ${id}`;
      await tx`update seo_pages set path = replace(path, ${from}, ${to}) where strpos(path, ${from}) > 0`;
      await tx`update redirects set to_path = replace(to_path, ${from}, ${to}) where strpos(to_path, ${from}) > 0`;
      await tx`update articles set body = replace(body, ${from}, ${to}) where strpos(body, ${from}) > 0`;
      // Picked for the home page: {"ids": [900001, …]}.
      await tx`
        update settings set value = jsonb_set(value, '{ids}', (
          select jsonb_agg(case when x = to_jsonb(${id}::int) then to_jsonb(${last}::int) else x end order by n)
          from jsonb_array_elements(value->'ids') with ordinality e(x, n)))
        where key = 'home_best' and value->'ids' @> to_jsonb(${id}::int)`;
    }
    await tx`select setval('objects_id_seq', ${last})`;
  },
  // 34: where an object stands, read from its map link (map_checked: when the link was last opened for it),
  // and the monthly fee of its building in lira.
  `alter table objects
    add column if not exists map_lat double precision,
    add column if not exists map_lng double precision,
    add column if not exists map_checked timestamptz,
    add column if not exists aidat int;`,
  // 35: subscriptions to new objects. first_shown: when an object first appeared on the site (hiding and showing it again
  // does not make it new). alerts.what: the catalogue query; since: objects shown later than this were not sent yet.
  `alter table objects add column if not exists first_shown timestamptz;
  update objects set first_shown = created_at where published and first_shown is null;
  create table if not exists alerts (
    id bigint generated always as identity primary key,
    key text not null,
    channel text not null default 'email',
    address text not null,
    lang text not null default 'ru',
    what jsonb not null,
    consent text not null,
    ip_hash text,
    nonce text unique,
    created_at timestamptz not null default now(),
    asked int not null default 1,
    asked_at timestamptz not null default now(),
    confirmed_at timestamptz,
    stopped_at timestamptz,
    since timestamptz,
    tried_at timestamptz,
    sent_at timestamptz,
    letters int not null default 0,
    fails int not null default 0
  );
  create index if not exists alerts_address on alerts (address);`,
  // 36: texts in the languages after Russian and English: {"fa": {"title": …, "description": …}} for an object,
  // {"fa": {"title", "excerpt", "body", "seo_title", "seo_description"}} for an article.
  `alter table objects add column if not exists texts jsonb not null default '{}';
  alter table articles add column if not exists texts jsonb not null default '{}';`,
];
