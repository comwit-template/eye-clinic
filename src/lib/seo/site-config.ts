/** 검색 결과와 공유 카드에 쓰는 기본값. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: "니어앤파안과",
  /** 로고 글자. 관리자와 없는 화면에서 쓴다. 사이트의 이름은 안과 정보를 따른다. */
  wordmark: "Near & Far",
  title: "니어앤파안과 | 어디가 흐린지 고르고 예약하세요",
  description: "책, 모니터, 길 건너 간판 가운데 잘 안 보이는 거리를 골라 예약에 담아 두세요. 받게 될 검사와 걸리는 시간도 미리 보여 드려요.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
