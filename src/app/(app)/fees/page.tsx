import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Fees from "@/services/app/page/fees";

export const metadata = buildMetadata({ title: "비용 안내", description: "건강보험 적용 진료와 비급여 항목, 진료비 결제 시점을 안내합니다.", path: "/fees" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Fees />
    </Suspense>
  );
}
