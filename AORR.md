# Step 2 - AORR 상태 머신 설계

## 1. Target과 완료 기준

### Target

- GitHub Pages `https://hjworks.github.io`에 배포 가능한 정적 HTML·CSS·JavaScript 웹사이트
- `HJ Works` 표기명, `HJ Works and more.` 소개, 자기소개와 뱀게임 프로젝트 소개
- 흑백·단일 센터·심플한 반응형 레이아웃
- 데스크톱·태블릿·모바일 대응
- 상단 `Games` 메뉴
- 키보드와 터치·스와이프를 지원하는 600px×600px 픽셀아트 지렁이 게임
- 시작 레벨 1~5 선택 및 속도/난이도 매핑
- 게임 오버 후 `먹이 번호 × log(1 + 플레이시간(초))` 점수 계산, 최대 10개 브라우저 캐시 기록, 0~999,999 표시
- 프로필에 표시할 기술 스택: Node.js, React, Tailwind CSS, Phaser 3. 단, 구현 방식은 현재 요구대로 정적 HTML·CSS·JavaScript를 유지한다.

### 완료 기준

- Claude의 전체 검증이 통과하고, 결과가 `PASSED`로 기록됨
- 모든 주요 메뉴·프로필·게임 흐름이 정적 호스팅 경로에서 동작함
- 반응형 레이아웃이 데스크톱·태블릿·모바일에서 깨지지 않음
- 키보드, 터치, 스와이프 입력과 게임 오버·재시작·점수 저장이 동작함
- 레벨 1~5와 다음 매핑이 정확함: `1→1.0/very easy`, `2→1.25/easy`, `3→1.5/normal`, `4→1.75/hard`, `5→2.0/very hard`
- 토큰 값이 출력·로그·코드·문서·Git에 없고 `github_token.txt`는 인증이 필요한 경우에만 사용됨
- 배포 전 HITL 승인 후 GitHub Pages 공개 상태를 확인함

## 2. Act: Codex가 수행할 최소 수정

상태 `READY`에서 `ACTING`으로 전환한 뒤 Codex는 현재 요구사항을 만족하는 데 필요한 파일만 수정한다.

1. 저장소 구조와 기존 파일을 확인하고, `github_token.txt`의 내용은 읽지 않는다.
2. 정적 진입 HTML, 스타일시트, 게임 JavaScript, 필요한 이미지·폰트 자산만 추가하거나 수정한다.
3. 의미 있는 HTML 구조, 접근 가능한 `Games` 메뉴, 반응형 CSS, 키보드·터치·스와이프 입력을 구현한다.
4. 게임 상태를 분리해 레벨 선택, 속도, 충돌, 점수, 게임 오버, 재시작, 브라우저 캐시 기록을 구현한다.
5. 외부 의존성·빌드 도구·프레임워크를 새로 추가하지 않는다. 기술 스택은 프로필 표기용이며 구현은 정적 HTML·CSS·JavaScript로 유지한다.
6. 인증이 실제로 필요할 때만 토큰 파일을 사용하며, 토큰 값은 화면·터미널·로그·소스·문서에 남기지 않는다.
7. 한 번의 Act에서는 하나의 개발 루프에 필요한 최소 범위만 변경하고 `VERIFYING`으로 넘긴다.

## 3. Observe: Claude가 실행할 테스트와 수집할 결과

Claude Code CLI Sonnet이 사용 가능하면 Claude가 Verifier가 된다. Claude는 Codex가 변경한 동일 작업 트리에서 아래 순서로 전체 검증을 실행하고 결과를 수집한다.

### 공통 검증

- `git diff --check`: 공백·패치 오류 확인
- 실제 파일 목록과 링크 대상 확인
- HTML·CSS·JavaScript 파일을 확인하되 `github_token.txt`는 내용 조회 대상에서 제외
- 저장소 추적·제외 상태에서 토큰 파일이 커밋 대상이 아닌지 확인
- 프로젝트에 이미 존재하는 검증 명령이 있으면 해당 명령을 우선 실행

### 정적 사이트·반응형 검증

- HTML 문법 및 필수 구조 확인: 제목, 메타 뷰포트, `Games` 메뉴, 프로필 섹션
- CSS 적용 및 미디어 쿼리 확인: 데스크톱·태블릿·모바일 폭에서 overflow와 겹침 여부
- 키보드 포커스와 메뉴 접근성 확인
- 로컬 정적 서버에서 새로고침, 내부 링크, 직접 진입 경로 확인

### 게임 기능 검증

- 레벨 1~5 선택값과 속도/난이도 매핑 확인
- 600px×600px 게임판, 랜덤 시작 위치, 표준 뱀 게임 충돌 규칙 확인
- 방향키 입력, 터치 버튼, 스와이프 입력 확인
- 먹이 번호와 `log(1 + 경과 초)` 계산, 0~999,999 표시 범위 확인
- 게임 오버 후 최대 10개 기록, 브라우저 캐시 저장, 재시작 확인
- 브라우저 콘솔 오류와 입력 중복·반대 방향 즉시 전환 오류 확인

### 수집 결과 형식

Claude는 다음을 기록한다: 실행한 명령/검증 항목, 성공·실패, 실패 파일과 줄, 재현 절차, 분류된 원인, 다음 상태, `CLAUDE_VERIFY` 또는 `CODEX_FALLBACK` 표기.

### Claude CLI 사용 불가

Claude CLI Sonnet을 시작·호출할 수 없거나 검증 결과를 받을 수 없으면 상태를 `CODEX_FALLBACK`으로 기록한다. 이 경우에만 Codex가 같은 테스트 목록을 실행하고, 결과를 Verifier 결과로 명시한다. Claude 사용 가능 여부를 확인하지 않고 Codex가 임의로 대체하지 않는다.

## 4. Reason: 실패 원인 분류

실패가 발생하면 Claude는 한 번의 Retry에 하나의 원인만 선택한다.

- `HTML`: 문법, 시맨틱 구조, 링크, 메타 뷰포트 문제
- `CSS`: 반응형, 레이아웃, 색상 대비, 픽셀아트 표시 문제
- `JAVASCRIPT`: 문법, 상태, 이벤트, 런타임 오류
- `GAME`: 이동, 충돌, 먹이, 레벨, 점수, 게임 오버, 저장 문제
- `CONTENT`: 사이트명, 소개, 프로젝트, 기술 스택, 연락처 불일치
- `TEST`: 테스트 명령·검증 절차·기대값 자체의 문제
- `ENVIRONMENT`: Node·브라우저·CLI·로컬 서버 등 실행 환경 문제
- `GITHUB`: 저장소·인증·브랜치·Pages 설정 접근 문제
- `DEPLOYMENT`: 배포 산출물·경로·Pages 공개 상태 문제
- `UNKNOWN`: 증거가 부족하거나 여러 분류가 동시에 남는 문제. 원인 확인을 위해 `HITL_REQUIRED`로 전환할 수 있음

## 5. Repeat: Codex 최소 수정 → Claude 동일 테스트 재실행

1. `VERIFYING`에서 실패하면 Claude가 실패 증거, 원인 분류, 관련 파일을 남긴다.
2. Codex는 `RETRYING`으로 전환하고 선택된 원인 하나와 직접 관련된 파일만 최소 수정한다.
3. Codex는 무관한 리팩터링, 디자인 확장, 의존성 추가를 하지 않는다.
4. 수정 후 동일한 테스트 명령과 동일한 기대값으로 `VERIFYING`을 다시 수행한다.
5. 전체 검증 통과 시에만 `PASSED`로 전환한다. 부분 통과는 `PASSED`가 아니다.
6. 같은 원인이 반복되거나 원인이 바뀌면 새 Retry 기록을 만들고, 세부 원인이 불명확하면 `HITL_REQUIRED`로 멈춘다.

## 6. Stop과 HITL 조건

### 상태 전이

```text
READY
  → ACTING (Codex 최소 수정 시작)
  → VERIFYING (Claude 전체 검증 시작)
  → PASSED (전체 검증 통과)
  → DEPLOY_APPROVAL_REQUIRED (배포 직전)
  → DEPLOYED (사람 승인 후 push·Pages 확인 완료)

VERIFYING
  → RETRYING (실패 원인 1개가 명확함)
  → HITL_REQUIRED (불명확·위험·승인 필요)
  → PASSED (전체 검증 통과)

RETRYING → ACTING → VERIFYING
모든 상태 → BLOCKED (필요한 외부 권한·환경·결정이 없고 안전한 대안이 없음)
```

### Stop 조건

- Claude의 전체 검증이 통과하면 `PASSED`에서 코드 루프를 멈춘다.
- `PASSED` 후 push·배포는 자동 진행하지 않고 `DEPLOY_APPROVAL_REQUIRED`에서 멈춘다.
- 사람이 배포를 승인하면 GitHub 인증, push, Pages 확인을 수행하고 `DEPLOYED`로 종료한다.
- 인증·환경·GitHub·배포 상태가 반복적으로 해결되지 않으면 증거와 함께 `BLOCKED`로 종료한다.

### HITL 조건

- 프로필·콘텐츠 요구사항과 실제 산출물이 충돌함
- 스코어 공식, 브라우저 캐시 정책, 게임 규칙을 안전하게 해석할 수 없음
- 토큰 사용, GitHub 권한, 공개 범위, 외부 링크가 필요함
- Claude 검증 결과가 불명확하거나 테스트가 신뢰할 수 없음
- `UNKNOWN` 원인을 한 파일의 최소 수정으로 분리할 수 없음
- 배포 공개에 대한 명시적 승인이 없음

## 7. 개발 루프 표

| 루프 | 입력 | Codex Act | Claude Verify | 통과 기준 | 다음 상태 |
|---|---|---|---|---|---|
| 1. 정적 구조·프로필 | `MEMORY.md`, 확정 프로필·기술 스택, 현재 저장소 구조 | 정적 HTML과 시맨틱 프로필 섹션, `Games` 메뉴 추가 | HTML 구조·문구·링크·뷰포트·토큰 노출 점검 | 프로필과 메뉴가 정확하고 정적 진입점이 로드됨 | VERIFYING → PASSED 또는 RETRYING |
| 2. 반응형 스타일 | 흑백, 단일 센터, 심플한 `medium.com` 방향 | CSS와 미디어 쿼리, 포커스·대비·overflow 최소 수정 | 데스크톱·태블릿·모바일 폭과 키보드 접근성 확인 | 세 화면 범위에서 레이아웃이 깨지지 않고 메뉴에 접근 가능 | VERIFYING → PASSED 또는 RETRYING |
| 3. 게임 기본 루프 | 600px×600px, 랜덤 시작, 표준 뱀 게임 규칙 | 게임판·이동·먹이·충돌·게임 오버·재시작 구현 | 로컬 서버에서 게임 상태와 콘솔 오류 확인 | 핵심 게임 흐름이 재현되고 오류가 없음 | VERIFYING → PASSED 또는 RETRYING |
| 4. 레벨·점수·기록 | 레벨 매핑, 난이도, 점수 공식, 최대 10개·0~999,999 | 시작 레벨 선택, 속도, 점수 계산, 캐시 저장·표시 구현 | 다섯 레벨, 점수 범위, 기록 제한·재로드 유지 확인 | 모든 매핑과 점수·기록 기준이 정확함 | VERIFYING → PASSED 또는 RETRYING |
| 5. 입력·모바일 | 키보드, 터치 우선, 스와이프, 반응형 화면 | 입력 어댑터와 모바일 컨트롤 최소 수정 | 방향키·터치·스와이프 및 화면 회전·작은 폭 확인 | 세 입력 방식이 충돌 없이 조작되고 접근성 라벨이 있음 | VERIFYING → PASSED 또는 RETRYING |
| 6. 통합·보안 | 전체 정적 산출물, `github_token.txt`, GitHub Pages 경로 | 링크·자산·보안 제외 설정만 필요한 범위에서 수정 | 전체 테스트, `git diff --check`, 토큰 비노출, 정적 경로 확인 | Claude 전체 검증 통과, 보안 위반 없음 | PASSED 또는 RETRYING/HITL_REQUIRED |
| 7. 배포 승인·공개 | `PASSED`, GitHub 저장소·Pages 설정, 사람 승인 | 승인 후에만 인증·push·Pages 배포 수행 | 공개 URL, 메뉴·게임·자산·HTTPS 상태 확인 | 공개 URL에서 최종 기능이 동작함 | DEPLOY_APPROVAL_REQUIRED → DEPLOYED 또는 BLOCKED |

## Self-Correcting TDD Loop

### Verifier 선택과 현재 상태

- 기본 역할: Codex = Worker, Claude Code CLI Sonnet = Verifier
- `claude` 명령 확인 결과: 사용 불가
- 로그인 상태 및 사용 가능한 Sonnet 모델: 조회 불가
- Sonnet 5 사용 여부: 확인 불가
- 현재 Verifier: `CODEX_FALLBACK`
- 실제 대체 모델명: `Codex GPT-5`
- Fallback 이유: `claude` 실행 파일이 PATH에 없음
- Claude가 복구되면 다음 루프부터 Claude를 우선 사용하며, 모델명을 실제 확인값으로 AORR.md와 MEMORY.md에 갱신한다.

### 실행 순서

1. Verifier가 변경 전 기준 작업 트리에서 전체 테스트를 실행한다. Claude 사용 가능 시 `CLAUDE_VERIFY`; 현재는 `CODEX_FALLBACK`으로 기록한다.
2. Verifier가 실패 항목, 핵심 오류, 관련 파일·라인, 실행 명령, exit code, fingerprint를 보고한다.
3. Codex가 fingerprint에 해당하는 원인 하나와 관련된 최소 코드만 수정한다.
4. Verifier가 변경 전과 동일한 테스트 명령·환경·기대값으로 재실행한다. Codex는 Claude가 실행한 테스트를 중복 실행하지 않는다.
5. 실패하면 Verifier가 새 결과와 fingerprint를 보고한다.
6. Codex가 새 실패 원인 하나에 대해서만 최소 수정하고 Verifier에 동일 검증을 요청한다.
7. 전체 테스트가 통과한 경우에만 `PASSED`로 전환한다.

### Verifier 테스트 범위

변경 전과 변경 후에 다음 전체 범위를 동일하게 실행한다.

- 파일 존재와 상대 경로, 정적 진입점과 자산 링크
- HTML 구조, 필수 메타 태그, 내부 링크, `Games` 메뉴
- CSS 반응형 동작 및 overflow: 375px, 768px, 1440px
- JavaScript 문법·런타임 오류, 브라우저 콘솔 오류
- 지렁이 게임: 레벨 1~5, 속도·난이도, 랜덤 시작, 충돌, 먹이, 점수, 게임 오버, 재시작, 최대 10개 캐시 기록
- 키보드, 터치 우선, 스와이프 입력
- 로컬 HTTP 서버 응답, 새로고침, 직접 경로 접근
- GitHub Pages 호환 상대 경로와 정적 자산 경로
- `github_token.txt` 내용은 어떤 테스트에서도 읽지 않으며, 토큰 값은 출력·로그·코드·문서·Git에 남지 않음

검증 도구는 저장소에 이미 있는 도구를 우선 사용한다. 별도 도구가 없으면 Claude가 사용 가능한 로컬 HTML 검사·Node 문법 검사·브라우저 자동화·HTTP 서버를 선택하고 명령을 결과에 기록한다. 도구 부족은 `TEST` 또는 `ENVIRONMENT`로 분류하며 테스트를 삭제하거나 완화하지 않는다.

### 실패 기록 형식

각 실행 결과에 다음 필드를 남긴다.

```text
verifier: CLAUDE_VERIFY | CODEX_FALLBACK
model: 실제 모델명
command: 실행한 명령
exit_code: 정수 또는 미실행 사유
error: 핵심 오류 한 줄
files: 관련 파일과 1-based 라인
fingerprint: 분류 + 파일 + 라인 + 정규화 오류의 SHA-256 식별자
attempt: 0(변경 전) 또는 1..6(Retry)
final_state: PASSED | RETRYING | HITL_REQUIRED | BLOCKED
```

### Retry 규칙

- 오류별 최대 Retry 횟수는 6회다.
- 동일 fingerprint가 6회 연속이면 즉시 중지하고 `HITL_REQUIRED`로 전환한다.
- 한 Retry에서는 원인 분류 하나와 직접 관련된 최소 파일만 수정한다.
- 테스트 삭제, assertion 완화, 기대값 변경, 오류 숨기기는 금지한다.
- 오류 원인이 바뀌면 새 fingerprint와 새 Retry 기록을 만들며, 동시에 여러 원인을 수정하지 않는다.
- 전체 테스트 통과 전에는 `PASSED`, `DEPLOY_APPROVAL_REQUIRED`, `DEPLOYED`로 전환하지 않는다.

### Fallback 규칙

- Claude CLI 사용 불가일 때만 Codex가 수정과 테스트를 모두 수행한다.
- Fallback 이유, 확인 시각, 사용 여부, 실제 모델명 `Codex GPT-5`를 매 실행 기록에 남긴다.
- Claude 사용 가능 상태에서는 Codex가 Claude의 테스트를 중복 실행하지 않고 결과를 기다린다.
- Fallback에서도 동일한 테스트 범위·실패 분류·fingerprint·6회 제한을 적용한다.

현재 Step 3에서는 위 Self-Correcting TDD 설계만 작성하며 코드 수정, 테스트 실행, push, 배포를 수행하지 않는다.
