# Tizen ExTester

ExTester(vscode-extension-tester)를 사용해 Tizen VS Code Extension 의 메뉴/커맨드 실행을 자동화하는 UI 테스트 프로젝트입니다.

## 요구 사항

- Node.js 18+
- Tizen Studio VS Code Extension 이 설치 가능한 환경

## 설치

```bash
npm install
```

## 사용법

### 기본 실행 (최신 VS Code)
```bash
npm test
```

### 특정 VS Code 버전으로 실행
```bash
npm run ui-test:vscode   # VS Code 1.95.0 기준
```

### 컴파일만
```bash
npm run compile
```

---

## 프로젝트 구조

```
src/test/ui-test/
├── helpers/
│   └── tizenHelper.ts          # Tizen 자동화 헬퍼 유틸리티
├── 01-tizen-commands.test.ts   # Command Palette 커맨드 검증
├── 02-tizen-menu.test.ts       # Activity Bar / Side Bar 메뉴 실행
└── 03-tizen-project.test.ts    # 프로젝트 생성 / Package Manager 플로우

test-resources/
└── settings.json               # 테스트용 VS Code 설정
```

---

## TizenHelper API

```typescript
const helper = new TizenHelper();

// Command Palette 로 커맨드 실행
await helper.executeCommand('Tizen: Certificate Manager');

// 등록된 모든 Tizen 커맨드 가져오기
const commands = await helper.getTizenCommands();

// Activity Bar 에서 Tizen Side Bar 열기
const sideBar = await helper.openTizenView();

// 알림 메시지 대기
const ok = await helper.waitForNotification('success', 30000);

// QuickPick 항목 선택
await helper.selectQuickPickItem('Web Application');
```

## 사전 정의된 커맨드 상수

```typescript
import { TIZEN_COMMANDS } from './helpers/tizenHelper';

await helper.executeCommand(TIZEN_COMMANDS.CERTIFICATE_MANAGER);
await helper.executeCommand(TIZEN_COMMANDS.BUILD_PROJECT);
await helper.executeCommand(TIZEN_COMMANDS.EMULATOR_MANAGER);
await helper.executeCommand(TIZEN_COMMANDS.DEVICE_MANAGER);
await helper.executeCommand(TIZEN_COMMANDS.CREATE_PROJECT);
```

---

## Tizen Extension 설치 방법

테스트 실행 전에 Tizen Extension 이 설치되어 있어야 합니다.

### 방법 1: vsix 파일로 설치
```bash
# test-resources/extensions/ 폴더에 .vsix 파일을 복사
cp tizen-studio-extension.vsix test-resources/extensions/
```

### 방법 2: -i 플래그로 ID 지정
`package.json` 의 `ui-test` 스크립트에 `-i tizen.vscode-tizen-...` 추가

---

## 동작 방식

1. `extest setup-and-run` 이 VS Code 와 ChromeDriver 를 자동 다운로드
2. Selenium WebDriver 로 VS Code Electron 앱 조작
3. Mocha 테스트 프레임워크로 테스트 실행 및 결과 보고
