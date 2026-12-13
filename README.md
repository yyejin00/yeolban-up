# 열반업~

목탁을 두드리고 염주를 굴리는, 링크로 바로 사용하는 모바일 중심 웹앱입니다.
목탁을 두드리면 타격음과 이미지 효과가 나오고, 염주를 굴리면 중앙을 지나는 알을 셉니다. 두 횟수는 화면을 전환해도 유지되고 새로고침하면 초기화됩니다.

## 기능별 TODO (2026-12-12 기준)

TODO는 기능 또는 코드 변경 단위로 작성합니다. 구현 완료와 실제 브라우저 검증은 각각의 항목으로 기록합니다.

### 개발 기반과 프리렌더

- [x] React + Vite, JavaScript/JSX, Node.js 24 LTS, pnpm 개발 환경 구성
- [x] GitHub 저장소 연결 및 목탁 클릭·타격음 기능 커밋과 푸시
- [x] `src/entry-prerender.jsx`와 `scripts/prerender.mjs`로 초기 화면 HTML 생성
- [x] `src/main.jsx`에서 프리렌더 HTML이 있으면 hydrateRoot, 없으면 createRoot 사용
- [x] `pnpm build` 전체 단계 성공 확인 (2026-12-12)

### 목탁 화면과 클릭

- [x] 목탁 WebP 이미지와 소개 문구 표시 (`src/App.jsx`)
- [x] useState로 클릭 횟수를 관리하고, 클릭마다 이전 횟수에 1을 더해 표시
- [x] 버튼 배경을 투명하게 유지하고 기본 테두리 제거
- [x] 누르는 동안 목탁 이미지 색만 진해졌다가 돌아오는 효과 적용
- [x] 화면 스타일을 인라인 스타일 대신 `src/App.css`에서 관리
- [x] Animate.css 설치 및 `src/index.css`에서 전역으로 불러오기
- [x] 목탁 클릭마다 `animate__pulse` 효과를 4배속으로 처음부터 재생
- [ ] 브라우저에서 첫 화면은 정지 상태이고 연타 시 효과가 매번 다시 시작하는지 확인
- [ ] 클릭 횟수 초기화 기능 추가

### 목탁 소리

- [x] `public/moctak.wav` 추가 및 음원 요청의 HTTP 200 응답 확인
- [x] useRef로 audio 요소를 참조하고 클릭 핸들러에서 재생
- [x] 클릭마다 currentTime을 0으로 돌려 음원을 처음부터 재생
- [x] play() 실패 시 오류를 콘솔에 기록
- [ ] 소리 켜기·끄기 버튼 추가
- [ ] 음소거 상태에서도 횟수 증가와 이미지 색상 효과가 유지되도록 연결

현재 연타 방식은 기존 소리를 처음부터 다시 재생합니다. 잔향을 겹쳐 재생하는 방식은 아직 구현하지 않았습니다.

### 기록 저장과 염주

- [ ] 횟수와 소리 설정을 localStorage에 저장하고 재방문 시 복원
- [ ] 프리렌더 화면과 첫 클라이언트 렌더를 일치시키고, 저장 기록을 읽기 전에 초기값으로 덮어쓰지 않도록 처리
- [x] 목탁과 염주 화면 전환 및 각 화면의 횟수 유지
- [x] 염주 드래그·휠·탭·방향키 조작과 별도 횟수 표시 구현
- [x] 중앙 구슬 강조, 위아래 흐림 효과 및 지원 기기에서 한 알마다 진동 요청
- [ ] 모바일 오른쪽 배치 적용 및 실제 기기에서 조작과 진동 확인

### 동작 검증과 배포

- [ ] PC 브라우저에서 첫 클릭·연타·음소거의 실제 소리 출력과 횟수 확인
- [ ] 모바일 Chrome·Safari에서 터치, 소리 재생, 스크롤 간섭 확인 및 기기·브라우저별 결과 기록
- [ ] 새로고침·재방문 시 기록 복원과 횟수 초기화 동작 확인
- [ ] 호스팅 연결 후 공개 URL에 배포하고 이미지·음원·조작 확인
- [ ] 배포된 사이트의 Google Search Console·네이버 서치어드바이저 등록 및 수집 상태 확인

### 회고

- [ ] 기능별로 발견한 문제·선택한 방법과 이유·실제 검증 결과 기록
- [ ] 배포 후 사용자의 재미·기분 변화·불편 사항을 받아 다음 개선 항목 정리

## 개발 재개 상태 (2026-12-04)

- React + Vite JavaScript 프로젝트 생성, pnpm 11.25.0 의존성 설치 완료
- pnpm build 성공, 개발 서버의 HTTP 200 응답과 한국어 제목 확인 완료
- 일반 사용자 터미널에서 pnpm 11.25.0 실행 확인 완료
- VS Code의 기본 code 명령이 Code.exe를 찾지 못해 서명된 old_Code.exe로 실행함. 창 제목 'App.jsx - 열반업 - Visual Studio Code'로 프로젝트와 파일 열림을 확인
- 12월 4일 개발 서버 재실행 및 http://127.0.0.1:5173/ HTTP 200 응답 확인

## 개발 환경

- Node.js 24 LTS (.nvmrc에 24.23.0을 지정합니다.)
- React + Vite
- JavaScript와 JSX (TypeScript를 사용하지 않습니다.)
- pnpm 11.25.0 (packageManager 필드로 버전을 지정합니다.)
- Animate.css를 `src/index.css`에서 한 번 불러옵니다. 효과별 재생 시간 등 화면 스타일은 `src/App.css`에서 관리합니다.

## 실행

현재 Windows nvm 환경에서는 `nvm use 24.23.0`으로 버전을 선택한 뒤 실행합니다.

```sh
pnpm install
pnpm dev
```

개발 서버에 표시되는 주소를 브라우저에서 엽니다. 기본 포트는 5173입니다.
VS Code에서 '터미널 > 작업 실행 > 열반업: 개발 서버'로도 시작할 수 있습니다.

```sh
pnpm lint
pnpm build
pnpm preview
```

lint는 코드 오류를 검사합니다. 특히 import가 빠진 JSX 컴포넌트는 오류로 처리합니다.
build는 클라이언트 빌드 → 프리렌더용 JavaScript 빌드 → HTML 삽입 순서로 실행하고, 배포용 정적 파일을 dist/에 생성합니다.
preview는 빌드 결과를 로컬에서 확인하는 명령입니다.
외부 공개 배포는 추후 호스팅을 연결해 진행합니다.

## 오류 수정 기록 (2026-12-05)

### 프리렌더 빌드 오류와 App import 누락

Node.js 24.23.0에서 `pnpm build` 실행 시 클라이언트·프리렌더용 JavaScript 빌드는 성공했지만, 마지막 HTML 삽입 단계에서 실패했습니다.
첫 번째 import 오류가 실행을 중단해, 두 번째 import 누락은 린트 경고로만 확인되는 상태였습니다.

| 위치 | 잘못되거나 빠진 부분 | 수정 내용 |
| --- | --- | --- |
| `scripts/prerender.mjs`의 import 구문 | `import App from './App.jsx'`가 존재하지 않는 `scripts/App.jsx`를 가리켜 `ERR_MODULE_NOT_FOUND` 발생. 이 파일에서 App을 직접 사용하지도 않았음. | 해당 import 제거. Vite가 생성한 `../.prerender/entry-prerender.js`의 `render` 함수만 사용. |
| `src/entry-prerender.jsx`의 import 구문 | `<App />`을 사용하면서 App을 불러오지 않아 `react(jsx-no-undef): 'App' is not defined` 경고 발생. | `import App from './App.jsx';` 추가. 실제 파일은 `src/App.jsx`. |
| `.oxlintrc.json`의 rules | JSX 컴포넌트 미정의가 경고로 처리되어 `pnpm lint`가 성공으로 종료됐음. | `react/jsx-no-undef`를 `error`로 지정해 같은 누락이 있으면 린트가 실패하도록 변경. |

상대 경로 `./`는 import를 작성한 파일의 폴더를 기준으로 합니다.
`src/entry-prerender.jsx`는 App을 HTML 문자열로 렌더링하고, `scripts/prerender.mjs`는 빌드된 render 함수를 호출해 `dist/index.html`의 `<!--app-html-->` 자리를 채웁니다.
JSX·CSS·이미지 import 처리는 Vite가 담당하고, Node.js에서는 빌드된 JavaScript를 실행합니다.

검증 결과:

- Node.js 24.23.0 / pnpm 11.25.0 환경에서 `pnpm build` 전체 단계 성공.
- `pnpm lint` 경고·오류 없이 성공.
- `dist/index.html`에 시작 화면과 제목이 생성되고 프리렌더 마커가 치환됨을 확인.
- 생성된 HTML이 참조하는 이미지·스크립트·스타일·아이콘 파일이 모두 존재함을 확인.
- 별도 라이브러리 추가나 의존성·lockfile 변경 없이 해결.

## 첫 배포 범위

목탁·염주 조작, 타격음, 횟수 표시·초기화, 소리 설정, localStorage 저장을 포함합니다. 구현 및 검증 상태는 위 기능별 TODO에서 관리합니다.

별도 백엔드, 로그인, 데이터베이스는 초기 범위에 포함하지 않습니다.
브라우저 저장 기록은 다른 기기로 동기화되지 않으며 사이트 데이터를 지우면 삭제됩니다.

## 첫 배포 후 다시 검토할 기능

배포가 완료되면 사용자에게 다음 두 항목을 리마인드합니다.

- [ ] 목탁·염주 입력 속도를 초당 횟수로 실시간 표시
- [ ] 입력 속도에 따라 반야심경 재생 속도를 빠르게 또는 느리게 조절

## 파일 안내

- src/App.jsx: 시작 화면과 이후 앱 기능
- src/App.css: 화면 스타일
- src/index.css: 공통 기본 스타일
- src/entry-prerender.jsx: App을 HTML 문자열로 렌더링하는 빌드 진입점
- scripts/prerender.mjs: 빌드된 render 함수로 배포 HTML에 화면 삽입
- vite.config.js: 개발 서버와 빌드 설정
