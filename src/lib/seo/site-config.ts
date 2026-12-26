/** 검색 결과와 공유 카드에 쓰는 기본값. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: "니어앤파안과",
  /** 로고 글자. 관리자와 없는 화면에서 쓴다. 사이트의 이름은 안과 정보를 따른다. */
  wordmark: "Near & Far",
  title: "니어앤파안과 | 진료 안내와 초진 예약",
  description: "진료별 검사 순서와 소요 시간, 예약 가능한 날짜를 확인하세요. 잘 안 보이는 거리도 선택할 수 있습니다.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
