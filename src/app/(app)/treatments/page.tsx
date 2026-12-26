import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Treatments from "@/services/app/page/treatments";

export const metadata = buildMetadata({ title: "진료", description: "진료별 소요 시간과 진료 순서, 부작용과 주의사항을 확인할 수 있습니다.", path: "/treatments" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Treatments />
    </Suspense>
  );
}
