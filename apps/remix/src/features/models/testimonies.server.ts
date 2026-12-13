import { ModelName } from "@gs/models";
import Database from "@gs/service/database.server";

export interface TestimonyProps {
  id: string;
  /** Name of the person. */
  title: string;
  /** Role and company. */
  subtitle?: string;
  content: string;
  association?: string;
  /** Source (a LinkedIn recommendation). */
  link?: string;
  date?: string;
  draft?: boolean;
}

const db = new Database<TestimonyProps & { id: string }>(ModelName.Testimonies);

/** Published recommendations, newest first. */
export async function getTestimonies(): Promise<TestimonyProps[]> {
  const all = await db.queryAll();

  return all
    .filter((item) => !item.draft)
    .sort((a, b) => String(b.date ?? "").localeCompare(String(a.date ?? "")));
}
