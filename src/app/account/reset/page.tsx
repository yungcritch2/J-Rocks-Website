import AuthCard from "@/components/ui/AuthCard";
import { ResetForm } from "@/components/ui/ResetForms";

export default async function ResetPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token = "" } = await searchParams;
  return (
    <AuthCard eyebrow="Your account" title="Set a new password">
      <ResetForm kind="customer" token={token} />
    </AuthCard>
  );
}
