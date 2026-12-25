/** 검색 결과와 공유 카드에 쓰는 기본값. 화면마다 다른 값은 buildMetadata({ ... }) 로 바꾼다. */
export const siteConfig = {
  name: "웜웰한의원",
  /** 로고 글자. 관리자와 없는 화면에서 쓴다. 사이트의 이름은 한의원 정보를 따른다. */
  wordmark: "Warmwell",
  title: "웜웰한의원 | 하루 중 언제 불편한지 표시하고 예약하세요",
  description: "하얀 약장의 서랍을 열어 진료를 고르고, 하루 줄 위에 불편한 때를 표시해 예약하세요.",
  /** 1200×630, public/og.png */
  ogImage: "/og.png",
  locale: "ko_KR",
  lang: "ko",
  /** X(트위터) 계정. @ 를 포함해 적는다. */
  twitterHandle: "",
} as const;

export type SiteConfig = typeof siteConfig;
