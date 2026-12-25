import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import FirstVisit from "@/services/app/page/first-visit";

export const metadata = buildMetadata({ title: "처음 오시는 분", description: "문을 열고 나갈 때까지 무엇을 하는지 차례로 보여 드려요.", path: "/first-visit" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <FirstVisit />
    </Suspense>
  );
}
