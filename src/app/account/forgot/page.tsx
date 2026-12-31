import Link from "next/link";
import AuthCard from "@/components/ui/AuthCard";
import { ForgotForm } from "@/components/ui/ResetForms";
import { linkClass } from "@/components/ui/styles";

export default function ForgotPage() {
  return (
    <AuthCard
      eyebrow="Your account"
      title="Forgot your password?"
      intro="Enter your email and we'll send a link to set a new one."
      footer={<Link href="/account/sign-in" className={linkClass}>Back to sign in</Link>}
    >
      <ForgotForm kind="customer" />
    </AuthCard>
  );
}
