import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Treatments from "@/services/app/page/treatments";

export const metadata = buildMetadata({ title: "진료", description: "초진, 시야 흐림, 눈 건조감, 소아 진료, 백내장 수술 상담, 재진에 필요한 검사와 주의사항을 안내합니다.", path: "/treatments" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Treatments />
    </Suspense>
  );
}
