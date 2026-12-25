import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Treatments from "@/services/app/page/treatments";

export const metadata = buildMetadata({ title: "진료", description: "침침할 때, 건조할 때, 아이 눈이 걱정될 때. 오시는 까닭에 가까운 말을 고르면 받는 검사와 주의할 점이 나와요.", path: "/treatments" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Treatments />
    </Suspense>
  );
}
