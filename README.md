# GAIA Baseball Girls R32

가이아 야구의 HTML, CSS, JavaScript와 실제 적용 에셋을 함께 담았습니다.

## 실행

GitHub에 올릴 때는 이 폴더 안의 파일과 하위 폴더를 저장소 루트에 놓으면 됩니다. 정적 웹 호스팅에서 루트의 `index.html`이 실행 파일입니다. 로컬에서는 이 폴더에서 `python -m http.server 8000`을 실행한 뒤 브라우저의 `http://localhost:8000/`을 여세요.

## 프로젝트 파일

| 경로 | 내용 |
| --- | --- |
| `index.html` | 게임 진입점 |
| `src/game.js`, `src/game.css` | 수정 가능한 게임 코드와 스타일 |
| `assets/runtime/` | 현재 빌드의 이미지와 사운드 |
| `docs/` | 구단 로스터, 시즌 구조, 구단 운영 기획 및 실행 에셋 목록 |

경기 BGM은 `Sports_Digest.mp3`, 경기 외 BGM은 `夏の日のベースボール.mp3`입니다. 장내 해설 17개와 주심 콜 10개는 `assets/runtime/sound/` 아래에 나뉘어 있습니다. BGM은 브라우저에서 첫 조작 후 재생됩니다.

메인의 **19** 단추는 성인 초상의 표시 전환입니다. 게임에 사용하는 19 모드 초상은 이 빌드에 포함되어 있습니다. 편집 원본과 이전 빌드는 별도 전체 작업본에 있습니다.

세이브는 브라우저의 `localStorage` 키 `gaia-baseball-career-v1`을 사용합니다. 다른 주소에서 열면 브라우저의 저장 공간도 달라집니다.
