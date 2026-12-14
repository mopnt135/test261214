# CLAUDE.md

Claude Code가 이 저장소에서 일할 때 따르는 안내서예요.

## 프로젝트

EASY TABLE은 밀키트를 쉽게 찾고, 상품 정보를 이해하고, 요리 초보자도 단계별 안내를 따라 안전하게 조리하도록 돕는 서비스예요.
지금 저장소에는 프론트엔드 웹 MVP v1이 들어 있어요.

## 기준 자료 (Single Source of Truth)

- 모든 기획 자료의 위치는 `docs/sources.md`에 있어요. 작업 전에 먼저 읽어요.
- 서비스 정책과 요구사항은 Notion, 화면 구성과 인터랙션은 Figma, 개발 범위와 우선순위는 Jira를 기준으로 해요.
- 자료끼리 내용이 다르면 임의로 정하지 않고 사용자에게 확인해요.
- Figma와 다르게 구현한 부분은 `web/README.md`의 "Figma와 다르게 만든 부분" 표에 기록해요.

## 폴더 구조

```
docs/sources.md        기획 자료 원본 목록
openspec/               기능별 요구사항 명세 (project.md, specs/<기능>/spec.md)
web/                   프론트엔드 (React 19, Vite, TypeScript)
  src/App.tsx          화면 주소(라우팅). HashRouter 사용
  src/pages/           화면 단위 컴포넌트
  src/components/ui.tsx  공통 부품 (상품 카드, 탭바, 대화상자, 토스트)
  src/data/products.ts 샘플 상품 데이터
  src/ai/mockAi.ts     규칙 기반 모의 AI (AI 밀키트 찾기)
  src/qr.ts            상품 QR 주소 규칙 (P-02)
  src/install.ts       바탕화면에 추가(설치) 기능과 서비스 워커 등록
  src/pages/PhoneDemo.tsx  휴대폰 바탕화면에서 앱을 실행하는 체험 화면 (#/demo)
  public/manifest.webmanifest, public/icons/, public/sw.js  앱 이름, 아이콘, 서비스 워커
  src/store.tsx        브라우저 저장소(localStorage) 기반 상태
  src/index.css        전체 스타일. 맨 위에 색상 변수
```

## 명령어

모든 명령은 `web/` 폴더에서 실행해요.

```bash
npm install      # 설치
npm run dev      # 개발 서버
npm run build    # 타입 검사와 배포용 빌드 (dist/)
npm run lint     # 코드 검사 (oxlint)
```

작업을 마치기 전에 `npm run build`와 `npm run lint`가 통과하는지 확인해요.
화면을 바꿨다면 375px 폭에서 가로 스크롤이 생기지 않는지도 확인해요.

## 반드시 지킬 규칙

### 안전 정보
- 원재료, 알레르기, 보관 방법, 조리 안전 정보는 지어내지 않아요. (정책 P-07, P-08, P-09)
- 정보가 없으면 `미등록` 또는 `정보 확인 필요`로 표시해요. 안전하다고 단정하는 표현을 쓰지 않아요.
- AI 기능은 등록된 상품 데이터 안에서만 답해요.
- 지금 상품 데이터는 모두 샘플이에요. 화면에 샘플이라는 안내를 유지해요.
- AI 기능은 규칙 기반 모의 AI예요. 화면의 "시연용 모의 AI" 표시를 지우지 않아요. 실제 AI로 바꿀 때도 대기, 결과, 오류 3장면과 면책 문구(P-09)를 유지해요.

### 접근성 (PRD NFR-04, NFR-07)
- 본문 글자 16px 이상, 누르는 영역 44×44px 이상
- 화면 폭 320~430px에서 정상 표시
- 버튼과 아이콘에는 화면 낭독기가 읽을 수 있는 이름(`aria-label`)을 붙여요.

### 비회원 이용 (정책 P-01)
- 홈, 탐색, 상품 상세, 조리 가이드는 로그인 없이 써야 해요.

### 보안
- API 키, 토큰, 비밀번호는 코드나 커밋에 넣지 않아요. `.env` 파일은 `.gitignore`로 제외되어 있어요.
- 키 이름과 예시값만 `.env.example`에 적어요.

### 표기
- 화면 문구는 쉬운 한국어로 써요.
- 시간은 한국시간(KST), 금액은 원화(원) 기준이에요. 금액은 `won()` 함수로 표시해요.

## 코드 작성 방식

- 새 화면은 `src/pages/`에 만들고 `src/App.tsx`에 주소를 추가해요.
- 주소의 상품 id가 바뀌어도 같은 화면 컴포넌트가 재사용되므로, 상품별 상태는 `key`로 초기화해요. (`ProductDetail`, `CookingGuide` 참고)
- `useEffect`는 정리 함수 말고는 아무것도 반환하지 않게 중괄호로 감싸요. (`window.scrollTo`가 Promise를 반환하는 브라우저가 있음)
- 새 스타일은 `src/index.css` 맨 위 색상 변수를 써요. 변수 값은 Figma 화면 캡처에서 뽑은 색이에요. AI, QR 화면 등 일부에는 색상값을 직접 적은 곳이 남아 있어요.
- 화면을 바꾸면 Figma 화면(01~12)과 나란히 놓고 비교해요. 다르게 만든 부분은 `web/README.md` 표에 적어요.
