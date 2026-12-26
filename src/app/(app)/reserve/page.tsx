import { Suspense } from "react";
import { buildMetadata } from "@/lib/seo";
import { PageBones } from "@/services/app/_components";
import Reserve from "@/services/app/page/reserve";

export const metadata = buildMetadata({ title: "예약", description: "진료와 예약 시간을 고르고 원하는 경우 잘 안 보이는 거리를 표시할 수 있습니다.", path: "/reserve" });

export default function Page() {
  return (
    <Suspense fallback={<PageBones />}>
      <Reserve />
    </Suspense>
  );
}
