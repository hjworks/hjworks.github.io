# MEMORY

## Project Settings

- GitHub Pages 주소: https://hjworks.github.io
- GitHub 저장소: https://github.com/hjworks/hjworks.github.io.git
- GitHub 토큰 파일명: `github_token.txt` (값은 읽거나 저장하지 않음)
- 프로필 참고 자료: `HJ Works`, 직함 없음, `HJ Works and more.`, repo owner `hjworks`, 이메일 `hjworks20@gmail.com`, 자기소개와 뱀게임, 기술 스택 Node.js·React·Tailwind CSS·Phaser 3
- 웹사이트 디자인 참고: `medium.com` 느낌, 흑백, 단일 센터, 심플한 레이아웃, 게임은 픽셀아트
- 게임 추가 기능: 600px×600px, 랜덤 시작, 표준 뱀 게임, 레벨 1~5 지정, 속도 1.0/1.25/1.5/1.75/2.0, 난이도 very easy/easy/normal/hard/very hard, 먹이 번호×log(1+플레이시간 초), 최대 10개 캐시 기록, 0~999,999 표시, 터치 우선·스와이프 지원

## Goal

- 정적 프로페셔널 웹사이트와 반응형 키보드·터치 지렁이 게임을 구현해 GitHub Pages에 배포

## Scope / Out of Scope

- Scope: 정적 HTML·CSS·JavaScript, 프로필, Games 메뉴, 반응형 UI, 게임, 브라우저 캐시, GitHub Pages
- Out of Scope: 백엔드, 외부 서비스, 인증 시스템, 임의 프레임워크·의존성 추가, 요구되지 않은 기능

## Execution

- Mode: `CODEX_WORKER + CLAUDE_VERIFIER` 사용 가능; Claude CLI 불가 시에만 `CODEX_FALLBACK`
- Claude model: Claude Code v2.1.220 실행·로그인 성공, `Sonnet 5` 사용 가능
- Last test: `PASS` — Step 5 Loop 1 Claude Sonnet 5 전체 검증 통과
- 상세 실행 기록: `AORR_LOG.md`

## Current State

- 상태: `PASSED`
- 완료 루프: Step 1 분석, Step 2 AORR 설계, Step 3 Self-Correcting TDD 설계, Step 5 Loop 1 정적 셸
- 다음 루프: 반응형 스타일 또는 게임 기본 루프
- Retry: 0회
- fingerprint: 없음
- blocker: 없음; Claude Sonnet 5 Verifier 활성
- 마지막 정상 commit·URL: 없음 / GitHub Pages 미배포

## Acceptance

- Claude 전체 검증 또는 명시된 Fallback 전체 검증 통과, 반응형 375px·768px·1440px, HTML·CSS·JavaScript·게임·입력·HTTP·GitHub Pages 호환성 충족, 배포 전 HITL 승인

## Guardrails

- 확인되지 않은 개인 정보를 생성하지 않음
- 기존 콘텐츠를 임의 삭제하지 않음
- 테스트를 삭제하거나 완화하지 않음
- 대규모 재작성을 하지 않음
- 백엔드·외부 서비스·프레임워크를 임의 추가하지 않음
- 토큰을 출력·로그·코드·문서·Git에 저장하지 않음
- 인증이 필요할 때만 `github_token.txt`를 사용하고 파일 내용은 노출하지 않음

## Retry / HITL

- 오류당 최대 6회 Retry, 한 Retry에 원인 하나와 최소 파일만 수정, 동일 fingerprint 6회면 중지
- Claude 테스트를 Codex가 중복 실행하지 않으며 Claude 불가 시에만 `CODEX_FALLBACK`으로 동일 테스트 수행
- 테스트 삭제·완화 금지, 불명확한 원인·권한·공개·배포 승인은 `HITL_REQUIRED`

## Recent Loops

| Loop | 상태 | 실행 모드·모델 | 변경 파일 | 테스트 결과 | Retry | 다음 작업 |
|---|---|---|---|---|---|---|
| Step 3 | 완료 | `CODEX_FALLBACK` · Codex GPT-5 | `AORR.md`, `MEMORY.md` | 설계만, 테스트 미실행 | 0 | MEMORY 압축 |
| Step 4 | 완료 | Codex GPT-5 | `MEMORY.md` | Claude CLI 재확인 전, 테스트 미실행 | 0 | 정적 구조·프로필 구현 |
| Step 5 Loop 1 | `PASSED` | Codex GPT-5 + `CLAUDE_VERIFY` · `claude-sonnet-5` | `index.html`, `styles.css`, `script.js`, `MEMORY.md`, `AORR_LOG.md` | 변경 전 FAIL, 변경 후 전체 PASS | 0 | 반응형 스타일 또는 게임 기본 루프 |
