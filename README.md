# 서울 3AM

실제 서울 도로와 건물 위를 달리는 3D 야간 레이싱. 브라우저에서 바로 달린다.

**바로 하기 / 앱으로 설치**: https://aaronkyung-a11y.github.io/seoul-3am/

- 안드로이드: 크롬으로 열고 첫 화면의 `앱으로 설치`
- 아이폰: 사파리로 열고 공유 단추 → `홈 화면에 추가`
- 한 번 연 뒤에는 인터넷 없이도 달린다

## 모드
- **레이스**: 경쟁차 5대. 뒤에서 돌격하고 옆에서 밀친다. 난이도 4단계
- **추격**: 순찰차를 밀쳐 내고 바리케이드를 빠져나가 끝까지 달아난다
- **난동**: 90초 동안 니트로로 최대한 많이 날리는 점수전
- **기록**: 코스마다 동·은·금메달 목표 시간에 도전

상금으로 차고에서 새 차를 사고 엔진, 니트로, 핸들, 차체를 올린다. 차는 모두 6종.

## 코스
광화문 → 강남 10.1 km · 강변북로 13.2 km · 강남 한 바퀴 10.7 km · 남산 소월길 6.7 km · 올림픽대로 15.3 km · 여의도 한 바퀴 7.0 km · 잠실 한 바퀴 6.1 km

## 구조
- `index.html`, `js/`, `data/`, `fonts/`: 게임. 빌드 없이 그대로 돈다
- `manifest.webmanifest`, `sw.js`, `pwa.js`, `icons/`: 설치판. `sw.js`의 파일 지문은 `tools/pwa.py`가 채운다
- `tools/`: 도로에서 코스를 뽑는 스크립트, 글꼴·아이콘 만들기, 자동 주행 시험
- `versions/`: 판마다의 코드. 데이터까지 포함한 전체 상태는 커밋 기록에 판마다 하나씩 있다
- `CHANGELOG.md`: 변경 기록

## 출처
- 도로와 건물: Overture Maps Foundation, © OpenStreetMap contributors (ODbL), 동아시아 건물 외곽 자료(Zenodo 8174931)
- 위성사진: Copernicus Sentinel-2. 지형: Terrain Tiles(Mapzen, SRTM 등)
- 글꼴: Black Han Sans, IBM Plex Sans KR (SIL OFL 1.1). 3D 엔진: three.js (MIT)
- 건물 높이는 대부분 추정값이고, 차와 상대 이름, 순찰차 도색은 지어낸 것이다

실제 도로에서는 규정 속도를 지켜 주세요.
