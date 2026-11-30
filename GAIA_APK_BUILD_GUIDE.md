# GAIA Baseball R55

기존 R54 굿즈샵 및 R51 경기 기능을 유지합니다. 앱 아이콘과 진동을 위한 최초 1회 APK 재빌드입니다.

- 기존 main에 ZIP 내부 경로를 그대로 덮어쓰기. `game-update/index.html`을 포함해 모든 변경을 한 커밋으로 올릴 것.
- 기존 `GAIA_APK_SIGNING` 시크릿을 유지. 서명키가 다른 경우 설치 실패할 수 있으니 기존 앱을 삭제하지 말 것.
- GitHub Actions의 GAIA Baseball APK 자동 실행 결과에서 R55 APK를 다운로드.
- 앱 패키지 com.gaia.baseball, 기존 저장소 키와 WebView origin 유지.
- 진동: 타격/포구/세이프/아웃/홈런 등. 일시정지 메뉴에서 켜기/끄기. 자동 경기 및 백그라운드 진동 금지.
- 이후 HTML만 갱신하면 온라인 업데이트.
