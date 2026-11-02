import { AuthForm } from "@/components/auth-form";

export const metadata = { title: "Ro'yxatdan o'tish" };

export default function Page() {
  return <div className="px-4 pb-10"><AuthForm mode="register" /></div>;
}
