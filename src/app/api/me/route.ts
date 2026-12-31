import { getCustomer } from "@/lib/auth/customer";

// Lets the inquiry form fill in a signed-in customer's details.
export async function GET() {
  const headers = { "Cache-Control": "no-store" };
  try {
    const c = await getCustomer();
    return Response.json(
      { customer: c ? { name: c.name, email: c.email, phone: c.phone } : null },
      { headers },
    );
  } catch {
    return Response.json({ customer: null }, { headers });
  }
}
