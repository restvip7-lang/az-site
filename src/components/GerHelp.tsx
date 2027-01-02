// Where to turn in Türkiye: the two offices and the German consulate in Antalya.
import Image from "next/image";
import { CONTACTS, RATINGS } from "@/lib/contacts";
import { GER_CONSULATE } from "@/lib/germany";
import type { GermanyText } from "@/lib/germany/de";
import { num } from "@/lib/format";
import { R } from "@/lib/routes";
import Din from "./Din";
import { Card, TONE, out, phone, tel } from "./KzHelp";

const maps = (kind: "search" | "dir", q: string, id?: string) =>
  kind === "dir"
    ? `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(q)}${id ? `&destination_place_id=${id}` : ""}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

export default function GerHelp({ t }: { t: GermanyText["help"] }) {
  const wa = `${CONTACTS.whatsapp}?text=${encodeURIComponent(t.hello)}`;
  const C = GER_CONSULATE;
  return (
    <ul className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {CONTACTS.offices.map((o) => {
        const g = RATINGS.find((r) => r.src === "Google" && r.cityEn === o.cityEn);
        const place = g && (new URL(g.url).searchParams.get("query_place_id") ?? undefined);
        const title = t.office(o.cityEn);
        return (
          <Card
            key={o.id}
            title={title}
            href={R.office(o.id)}
            map={o.map}
            picture={<Image src={o.photo} alt={title} fill sizes="(max-width: 1024px) 100vw, 420px" className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]" />}
            badge={g && <span className="absolute bottom-3 left-3 rounded-full bg-ink/75 px-3 py-1.5 text-[13px] font-bold leading-none text-white backdrop-blur-sm"><span className="text-ger-gold">★</span> {num(g.value)} {t.rating}</span>}
            rows={[
              { icon: "pin", v: t.where[o.id][0], d: t.where[o.id][1] },
              { icon: "clock", v: t.hours[0], d: t.hours[1] },
              { icon: "call", v: phone(CONTACTS.phone), d: t.phone },
              { icon: "parking", v: t.parking[0], d: t.parking[1] },
            ]}
            address={o.address}
            acts={[
              { icon: "call", t: t.acts.call, href: CONTACTS.phoneHref, tone: TONE.call },
              { icon: "whatsapp", t: t.acts.whatsapp, href: wa, tone: TONE.whatsapp },
              { icon: "telegram", t: t.acts.telegram, href: CONTACTS.telegram, tone: TONE.telegram },
              { icon: "route", t: t.acts.route, href: place ? maps("dir", "AZPO GROUP", place) : o.map, tone: TONE.route },
            ]}
            socialsTitle={t.socials}
            socials={[
              { icon: "instagram", t: "Instagram", href: CONTACTS.instagram },
              { icon: "youtube", t: "YouTube", href: CONTACTS.youtube },
              { icon: "mail", t: t.mail, href: `mailto:${CONTACTS.email}` },
            ]}
          />
        );
      })}
      <Card
        ours={false}
        title={t.consulate.t}
        map={maps("search", C.query)}
        picture={(
          <>
            <Image src="/img/dest/antalya.webp" alt="" fill sizes="(max-width: 1024px) 100vw, 420px" className="object-cover" />
            <span className="absolute inset-0 flex items-center justify-center bg-ink/15">
              <span className="w-[74%] max-w-[300px] overflow-hidden rounded-[10px] bg-white text-center text-black shadow-lg">
                <span aria-hidden className="grid h-3 grid-cols-3"><i className="bg-black" /><i className="bg-ger-red" /><i className="bg-ger-gold" /></span>
                <Din className="block px-4 pb-3.5 pt-3 text-lg leading-tight">Konsulat der Bundesrepublik Deutschland<span className="block text-sm">Antalya</span></Din>
              </span>
            </span>
          </>
        )}
        rows={[
          { icon: "pin", v: t.consulate.place[0], d: t.consulate.place[1] },
          { icon: "clock", v: t.consulate.hours[0], d: t.consulate.hours[1] },
          { icon: "call", v: phone(C.phone), d: t.consulate.phone },
          { icon: "sos", alert: true, v: <a href={C.help} {...out} className="text-brand-500 underline decoration-brand-500/30 underline-offset-4 hover:decoration-brand-500">{t.consulate.sos[0]}</a>, d: t.consulate.sos[1] },
        ]}
        address={C.address}
        acts={[
          { icon: "call", t: t.acts.call, href: tel(C.phone), tone: TONE.call },
          { icon: "sos", t: t.acts.sos, href: C.help, tone: TONE.sos },
          { icon: "pin", t: t.acts.web, href: C.web, tone: TONE.telegram },
          { icon: "route", t: t.acts.route, href: maps("dir", C.query), tone: TONE.route },
        ]}
        socialsTitle=""
        socials={[]}
      />
    </ul>
  );
}
