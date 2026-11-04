import type { Metadata } from "next";
import { Suspense } from "react";
import { DemoForm } from "@/components/lugat/demo-form";
import { PageBanner } from "@/components/page-banner";

export const metadata: Metadata = { title: "Taqdimot rejimi", robots: { index: false, follow: false } };

export default function Page() {
  return (
    <>
      <PageBanner title="Taqdimot rejimi" subtitle="Navoiy lug'atining ma'nolari taqdimot uchun berilgan kod bilan ochiladi" crumbs={[{ href: "/", label: "Bosh sahifa" }, { label: "Taqdimot rejimi" }]} />
      <div className="mx-auto max-w-md px-4 py-8">
        <Suspense>
          <DemoForm />
        </Suspense>
      </div>
    </>
  );
}
