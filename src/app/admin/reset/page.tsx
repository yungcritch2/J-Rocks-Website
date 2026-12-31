import AuthCard from "@/components/ui/AuthCard";
import { ResetForm } from "@/components/ui/ResetForms";

export default async function AdminResetPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token = "" } = await searchParams;
  return (
    <div className="min-h-screen flex items-center px-6 py-16">
      <AuthCard eyebrow="J Rock's" title="Set a new password">
        <ResetForm kind="admin" token={token} />
      </AuthCard>
    </div>
  );
}
