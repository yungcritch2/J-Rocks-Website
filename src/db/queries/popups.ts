import { db } from "@/db";

export type Popup = {
  id: number;
  name: string;
  kind: "signup" | "announcement";
  enabled: boolean;
  eyebrow: string;
  title: string;
  body: string;
  button_label: string;
  button_href: string;
  success_message: string;
  pages: "all" | "home";
  delay_seconds: number;
  frequency_days: number;
  created_at: Date;
  updated_at: Date;
};

export type PopupInput = Omit<Popup, "id" | "created_at" | "updated_at">;

// What the public site is allowed to see of a pop-up.
export type PublicPopup = Omit<Popup, "name" | "enabled" | "created_at" | "updated_at">;

export async function listPopups() {
  return db()<(Popup & { signups: number })[]>`
    select p.*, (select count(*)::int from subscribers s where s.popup_id = p.id) as signups
    from popups p order by p.enabled desc, p.updated_at desc
  `;
}

export async function getPopup(id: number): Promise<Popup | null> {
  const rows = await db()<Popup[]>`select * from popups where id = ${id}`;
  return rows[0] ?? null;
}

export async function activePopups() {
  return db()<PublicPopup[]>`
    select id, kind, eyebrow, title, body, button_label, button_href, success_message,
           pages, delay_seconds, frequency_days
    from popups where enabled order by updated_at desc limit 5
  `;
}

export async function createPopup(p: PopupInput): Promise<number> {
  const rows = await db()<{ id: number }[]>`
    insert into popups (name, kind, enabled, eyebrow, title, body, button_label, button_href,
                        success_message, pages, delay_seconds, frequency_days)
    values (${p.name}, ${p.kind}, ${p.enabled}, ${p.eyebrow}, ${p.title}, ${p.body}, ${p.button_label},
            ${p.button_href}, ${p.success_message}, ${p.pages}, ${p.delay_seconds}, ${p.frequency_days})
    returning id
  `;
  return rows[0].id;
}

export async function updatePopup(id: number, p: PopupInput) {
  await db()`
    update popups set
      name = ${p.name}, kind = ${p.kind}, enabled = ${p.enabled}, eyebrow = ${p.eyebrow},
      title = ${p.title}, body = ${p.body}, button_label = ${p.button_label},
      button_href = ${p.button_href}, success_message = ${p.success_message}, pages = ${p.pages},
      delay_seconds = ${p.delay_seconds}, frequency_days = ${p.frequency_days}, updated_at = now()
    where id = ${id}
  `;
}

export async function setPopupEnabled(id: number, enabled: boolean) {
  await db()`update popups set enabled = ${enabled}, updated_at = now() where id = ${id}`;
}

export async function deletePopup(id: number) {
  await db()`delete from popups where id = ${id}`;
}

// --- People who left their email in a pop-up ---

export type Subscriber = {
  id: number;
  email: string;
  popup_id: number | null;
  popup_name: string | null;
  created_at: Date;
};

export async function addSubscriber(email: string, popupId: number | null) {
  await db()`
    insert into subscribers (email, popup_id)
    values (${email}, (select id from popups where id = ${popupId}))
    on conflict (email) do nothing
  `;
}

export const SUBSCRIBER_PAGE_SIZE = 50;

export async function listSubscribers(page: number, limit = SUBSCRIBER_PAGE_SIZE) {
  const sql = db();
  const [rows, total] = await Promise.all([
    sql<Subscriber[]>`
      select s.id, s.email, s.popup_id, p.name as popup_name, s.created_at
      from subscribers s left join popups p on p.id = s.popup_id
      order by s.created_at desc limit ${limit} offset ${(page - 1) * limit}
    `,
    sql<{ n: number }[]>`select count(*)::int as n from subscribers`,
  ]);
  return { rows, total: total[0].n };
}

export async function deleteSubscriber(id: number) {
  await db()`delete from subscribers where id = ${id}`;
}
