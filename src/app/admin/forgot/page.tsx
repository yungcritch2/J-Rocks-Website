import Link from "next/link";
import AuthCard from "@/components/ui/AuthCard";
import { ForgotForm } from "@/components/ui/ResetForms";
import { linkClass } from "@/components/ui/styles";

export default function AdminForgotPage() {
  return (
    <div className="min-h-screen flex items-center px-6 py-16">
      <AuthCard
        eyebrow="J Rock's"
        title="Reset admin password"
        intro="Enter your admin email and we'll send a link to set a new password."
        footer={<Link href="/admin/sign-in" className={linkClass}>Back to sign in</Link>}
      >
        <ForgotForm kind="admin" />
      </AuthCard>
    </div>
  );
}
