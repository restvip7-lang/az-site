import { requireArea } from "@/lib/admin/auth";
import { objectOptions } from "@/lib/admin/options";
import { saveObjectAction } from "../../../actions";
import ObjectForm from "@/components/admin/ObjectForm";
import PageHead from "@/components/admin/PageHead";
import { adminLang, adminT } from "@/lib/admin/i18n/server";

export async function generateMetadata() {
  const t = await adminT();
  return { title: t("Новый объект") };
}

const none = { v: "", u: "m" as const };

export default async function NewObject() {
  const t = await adminT();
  await requireArea("objects", true);
  const options = await objectOptions(await adminLang());
  return (
    <>
      <PageHead title={t("Новая новостройка или объект")} back={{ href: "/admin/objects/", label: t("Все объекты") }} />
      <ObjectForm
        action={saveObjectAction}
        options={options}
        values={{
          published: false, sold: false, is_project: true, title: "", developer: "", city: "alanya", district: "", types: ["Квартиры"], layouts: [],
          bed_min: "", bed_max: "", bathrooms: "", bathrooms_max: "", area: "", area_max: "", floor: "", floors: "", year: "",
          furnished: false, installments: "", aidat: "", price: "", price_max: "", currency: "EUR",
          tags: ["Новостройка", "От застройщика"], features: [], views: [], heating: [],
          dist: { sea: none, airport: { v: "", u: "km" }, hospital: { v: "", u: "km" }, shopping: none },
          map_url: "", description: "", title_en: "", description_en: "", title_fa: "", description_fa: "", title_de: "", description_de: "", photos: [],
          ex: { exclusive: "", until: "", why: "", complex: "", market: [], market_at: "" },
        }}
      />
    </>
  );
}
