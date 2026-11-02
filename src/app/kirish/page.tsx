import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Kirish" };

export default function Page() {
  return <div className="px-4 pb-10"><AuthForm mode="login" /></div>;
}
