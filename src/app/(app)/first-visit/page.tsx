import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import FirstVisit from "@/services/app/page/first-visit";

export const metadata = buildMetadata({ title: "처음 오시는 분", description: "초진 접수부터 수납까지의 절차와 방문 전 준비사항을 안내합니다.", path: "/first-visit" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <FirstVisit />
    </Suspense>
  );
}
