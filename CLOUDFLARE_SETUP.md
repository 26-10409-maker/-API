# K-WEATHER LAB — Cloudflare Worker 배포 준비

이 저장소의 `worker.js`는 GitHub Pages에서 기상청 API허브에 직접 요청하지 않고 Cloudflare Worker를 통해 지상관측(ASOS) 시간자료를 받도록 하는 중계 서버 코드입니다.

## 현재 상태

- Worker 코드 작성: 완료
- GitHub 저장소 반영: 별도 커밋으로 반영 예정
- Cloudflare 계정 생성 및 Worker 배포: 계정 소유자의 작업 필요
- 기상청 인증키 등록: 배포 후 Cloudflare Worker Secret으로 등록 필요
- 프론트엔드 연결: Worker 주소가 발급된 뒤 `index.html`을 수정해야 함
- 실제 API 응답 테스트: 배포와 인증키 등록 후 진행 가능

## 배포 단계

1. Cloudflare 계정을 만들고 로그인합니다.
2. Workers & Pages에서 새 Worker를 만듭니다.
3. Worker 편집기에 저장소의 `worker.js` 전체 내용을 붙여 넣고 배포합니다.
4. Worker 설정의 Variables and Secrets에서 **Secret** `KMA_API_KEY`를 추가하고 기상청 API허브에서 새로 발급한 인증키를 입력합니다.
5. 일반 환경변수 `ALLOWED_ORIGIN`을 GitHub Pages의 정확한 Origin으로 설정합니다. 예: `https://26-10409-maker.github.io` (실제 Pages 주소가 다르면 실제 주소 사용)
6. 배포된 Worker 주소와 Pages 주소를 확인합니다.

## API 확인

배포 후 브라우저에서 다음 주소를 열어 확인합니다.

`https://<worker-name>.<account-subdomain>.workers.dev/api/surface?station=143`

정상 응답이면 JSON에 `ok: true`와 `data`가 포함됩니다. 이 주소를 공개해도 인증키는 응답에 포함되지 않습니다.

## 보안

- 인증키를 `index.html`, GitHub 저장소, URL, 공개 이슈에 넣지 마세요.
- 이전 대화에서 URL에 포함해 공유한 인증키는 노출된 것으로 간주하고 폐기/재발급하는 것이 안전합니다.
- `KMA_API_KEY`는 반드시 Cloudflare Secret으로 저장하세요. 일반 텍스트 변수로 저장하지 마세요.
- `ALLOWED_ORIGIN`에는 실제 GitHub Pages Origin만 설정하세요.
