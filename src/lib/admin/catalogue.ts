// Rebuilding the site catalogue after a change in the admin.
import "server-only";
import { revalidateTag } from "next/cache";

export async function refreshCatalogue() {
  revalidateTag("properties");
}
