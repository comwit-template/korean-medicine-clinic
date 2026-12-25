import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Fees from "@/services/app/page/fees";

export const metadata = buildMetadata({ title: "비용 안내", description: "건강보험이 되는 진료와 되지 않는 진료의 비용을 적었어요.", path: "/fees" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Fees />
    </Suspense>
  );
}
