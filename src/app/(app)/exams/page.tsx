import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Exams from "@/services/app/page/exams";

export const metadata = buildMetadata({ title: "검사 순서와 걸리는 시간", description: "문을 열고 나갈 때까지 받게 될 검사와 걸리는 시간이에요. 동공을 넓히는 검사 뒤에는 운전하기 어려워요.", path: "/exams" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Exams />
    </Suspense>
  );
}
