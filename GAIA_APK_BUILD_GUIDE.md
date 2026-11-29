# GAIA Baseball R49B: 최초 APK 설치 + 게임 자동 업데이트

- 저장소: `Alix1211/Gaia-baseball` / `main`
- 온라인 게임 파일: `game-update/index.html`
- Android 패키지 ID: `com.gaia.baseball` (이전 자동 빌드 패키지와 동일)
- 고정 WebView 주소와 저장 공간 유지: `https://appassets.androidplatform.net/assets/index.html`
- R49B 원본 HTML 그대로. 가로 전체화면, Android 7.0 이상.

## 1. 최초 한 번만 APK 빌드
1. 이전에 전달한 `GAIA_BASEBALL_SIGNING_SECRET.txt`를 **파일로 업로드하지 말고** 저장소 Settings > Secrets and variables > Actions > New repository secret에서 `GAIA_APK_SIGNING` 값으로 등록한다. 이미 등록했다면 유지한다. 미등록 시 임시 디버그 키로 빌드되며 향후 네이티브 APK 교체에 문제가 생길 수 있다.
2. ZIP을 풀고 내부 파일과 폴더를 저장소 루트에 복사한다. 숨김 `.github` 포함. 기존 자료는 삭제하지 않는다.
3. GitHub Desktop에서 Commit → Push origin(main). Actions > GAIA Baseball APK에서 성공한 실행의 Artifacts > GAIA_BASEBALL_R49B_APK를 다운로드한다. 필요한 경우 Run workflow를 눌러 수동 실행한다.
4. 다운로드한 ZIP을 풀고 APK를 설치한다. 최초 설치부터 자동 업데이트 기능이 포함된 이 패키지를 사용한다.

## 2. 이후에는 APK 없이 업데이트
1. 새로운 완성 HTML을 `game-update/index.html`로 이름을 바꾸어 덮어쓴다.
2. main 브랜치에 커밋/푸시한다. **android-app 또는 워크플로는 수정할 필요 없다.** game-update만 변경하면 APK 워크플로는 시작하지 않는다.
3. 앱을 완전히 종료하고 다시 실행한다. 고정 HTTPS URL `https://raw.githubusercontent.com/Alix1211/Gaia-baseball/main/game-update/index.html`에서 업데이트를 확인한다. GitHub 캐시 때문에 반영이 다소 지연될 수 있다.
4. ETag가 동일하면 본문을 다시 받지 않는다. 새 파일은 임시 저장 후 길이/HTML 시작·종료 구조를 검사하고 기존 캐시를 원자적으로 교체한다. 오프라인 또는 HTTP 오류/불완전 다운로드 시 기존 캐시 또는 APK 내장 원본으로 실행한다. 경기 도중에는 자동 재시작하지 않는다. 최초 온라인 실행 시 원본을 한 번 받아 캐시할 수 있다.

## 3. 저장 및 주의
- 다운로드한 HTML과 내장 HTML 모두 같은 WebView origin으로 실행되므로 localStorage 저장 공간이 유지된다. 단, 이후 HTML 자체의 저장 키 또는 데이터 스키마를 호환되게 유지해야 한다. 앱 삭제·데이터 초기화 금지. 브라우저에서 사용하던 세이브가 APK로 자동 이전되는 것은 아니다.
- 완전한 단일 HTML 파일을 올려야 한다. 추가 외부 에셋이 필요한 버전에는 별도의 업데이트 설계가 필요하다. 업데이트 HTML 크기 상한 80MiB(웹 업로드 도구의 별도 제한에 주의).
- 현재 GitHub 저장소는 공개 상태로 확인되었다. 이 방식은 공개 raw URL을 사용하므로 비공개로 전환하면 별도의 접근 인증 구조가 필요하다. 공개하기 원하지 않는 콘텐츠는 공개 저장소에 올리지 않는다. 비밀 키나 토큰을 HTML/APK에 넣지 않는다.
- 새 업데이트의 JavaScript 실행 오류까지 검사하는 것은 아니다. 문제가 생기면 GitHub에서 마지막 정상 HTML로 되돌린다.
- 기존 APK 빌드용 `android-app/app/src/main/assets/index.html`을 이미 올렸더라도 이번 Gradle은 `game-update`를 내장 에셋 경로로 사용한다.

## 검증 범위
R49B HTML 바이트 동일 및 ZIP 무결성, Java 업데이트 모듈의 로컬 HTTP 테스트, YAML/XML 구조 및 워크플로 트리거 검토. Android SDK/Gradle 빌드 및 실제 기기 설치 테스트는 미실행.
