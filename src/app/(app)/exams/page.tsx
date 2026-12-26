import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Exams from "@/services/app/page/exams";

export const metadata = buildMetadata({ title: "검사 순서와 걸리는 시간", description: "진료별 검사 순서와 예상 소요 시간을 확인하세요. 동공을 넓히는 검사 당일에는 운전하지 마세요.", path: "/exams" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Exams />
    </Suspense>
  );
}
