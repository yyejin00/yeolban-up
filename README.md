# 열반업~

목탁을 두드리고 염주를 굴리는, 링크로 바로 사용하는 모바일 중심 웹앱입니다.
현재는 프로젝트 초기 구성과 시작 화면까지 준비한 상태입니다.

## 개발 재개 상태 (2026-12-04)

- React + Vite JavaScript 프로젝트 생성, pnpm 11.25.0 의존성 설치 완료
- pnpm build 성공, 개발 서버의 HTTP 200 응답과 한국어 제목 확인 완료
- 일반 사용자 터미널에서 pnpm 11.25.0 실행 확인 완료
- VS Code의 기본 code 명령이 Code.exe를 찾지 못해 서명된 old_Code.exe로 실행함. 창 제목 'App.jsx - 열반업 - Visual Studio Code'로 프로젝트와 파일 열림을 확인
- 12월 4일 개발 서버 재실행 및 http://127.0.0.1:5173/ HTTP 200 응답 확인
- CSS 라이브러리는 아직 설치하지 않음. Emotion, Tailwind CSS, Mantine 비교 추천 후 사용자 선택 대기

## 개발 환경

- Node.js 24 LTS (.nvmrc에 24.23.0을 지정합니다.)
- React + Vite
- JavaScript와 JSX (TypeScript를 사용하지 않습니다.)
- pnpm 11.25.0 (packageManager 필드로 버전을 지정합니다.)
- CSS 라이브러리는 사용자 선택 후 추가합니다. 현재는 기본 CSS입니다.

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

- 목탁 터치, 타격음, 애니메이션, 횟수 계산
- 염주 조작과 횟수 계산
- 소리 설정과 횟수 초기화
- 횟수와 설정을 localStorage에 저장
- 첫 사용자 동작에서 오디오 활성화 및 모바일 터치 확인

별도 백엔드, 로그인, 데이터베이스는 초기 범위에 포함하지 않습니다.
브라우저 저장 기록은 다른 기기로 동기화되지 않으며 사이트 데이터를 지우면 삭제됩니다.

## 첫 배포 후 다시 검토할 기능

배포가 완료되면 사용자에게 다음 두 항목을 리마인드합니다.

- 목탁·염주 입력 속도를 초당 횟수로 실시간 표시
- 입력 속도에 따라 반야심경 재생 속도를 빠르게 또는 느리게 조절

## 파일 안내

- src/App.jsx: 시작 화면과 이후 앱 기능
- src/App.css: 화면 스타일
- src/index.css: 공통 기본 스타일
- src/entry-prerender.jsx: App을 HTML 문자열로 렌더링하는 빌드 진입점
- scripts/prerender.mjs: 빌드된 render 함수로 배포 HTML에 화면 삽입
- vite.config.js: 개발 서버와 빌드 설정
