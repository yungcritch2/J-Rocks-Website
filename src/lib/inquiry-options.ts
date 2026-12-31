// The choices on the inquiry form. The form, the server check and the admin all
// read this one list, so a new option is added once.
export const pieceTypes = {
  pendant: "Custom Pendant",
  ring: "Custom Ring",
  bracelet: "Custom Bracelet",
  earrings: "Custom Earrings",
  other: "Other",
} as const;

export const budgets = {
  "under-500": "Under $500",
  "500-1000": "$500 - $1,000",
  "1000-2500": "$1,000 - $2,500",
  "2500-5000": "$2,500 - $5,000",
  "5000-10000": "$5,000 - $10,000",
  "10000+": "$10,000+",
} as const;

export const timelines = {
  flexible: "Flexible",
  "1-2-weeks": "1-2 Weeks",
  "2-4-weeks": "2-4 Weeks",
  "1-2-months": "1-2 Months",
  "3-months+": "3+ Months",
} as const;

export const statuses = ["new", "contacted", "in_progress", "completed", "archived"] as const;
export type InquiryStatus = (typeof statuses)[number];

// What the owner sees in /admin.
export const statusLabels: Record<InquiryStatus, string> = {
  new: "New",
  contacted: "Contacted",
  in_progress: "In progress",
  completed: "Completed",
  archived: "Archived",
};

// What a customer sees on their account page.
export const customerStatusLabels: Record<InquiryStatus, string> = {
  new: "Received",
  contacted: "In discussion",
  in_progress: "In production",
  completed: "Completed",
  archived: "Closed",
};

export function labelFor(map: Record<string, string>, key: string): string {
  return map[key] ?? (key || "Not given");
}

// Inspiration photos: the browser shrinks them before sending.
export const MAX_IMAGES = 4;
export const MAX_IMAGE_BYTES = 1_200_000;
