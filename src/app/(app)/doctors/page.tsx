import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Doctors from "@/services/app/page/doctors";

export const metadata = buildMetadata({ title: "의료진", description: "담당별 진료 요일과 시간을 확인할 수 있습니다.", path: "/doctors" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Doctors />
    </Suspense>
  );
}
