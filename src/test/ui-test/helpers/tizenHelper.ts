import * as fs from 'fs';
import * as os from 'os';
import * as path from 'path';
import { Key } from 'selenium-webdriver';
import {
  Workbench,
  InputBox,
  ActivityBar,
  SideBarView,
  VSBrowser,
  By,
  WebElement,
  until
} from 'vscode-extension-tester';

const TIZEN_PATH_CONFIG = path.join(os.homedir(), '.tizen.path.config');

export function getTizenSdkPath(): string | undefined {
  try {
    const raw = fs.readFileSync(TIZEN_PATH_CONFIG, 'utf-8');
    const config = JSON.parse(raw) as { url?: string };
    return config.url;
  } catch {
    return undefined;
  }
}

// tizen.vscode-tizen-csharp 에서 실제 등록된 커맨드 타이틀
export const TIZEN_COMMANDS = {
  WELCOME_PAGE: 'Tizen: Open Tizen Welcome Page',
  INSTALL_CLI: 'Tizen: Install Tizen CLI',
  SET_SDK_PATH: 'Tizen: Set SDK Path',
  REMOVE_SDK: 'Tizen: Remove SDK',
  SET_CHROME_PATH: 'Tizen: Set Chrome Path',

  SHOW_DEVICE: 'Tizen: Show Device',
  SHOW_DEVICE_LOG: 'Tizen: Show Device Log',
  SHOW_EMULATOR: 'Tizen: Show Emulator',
  SHOW_CERTIFICATE: 'Tizen: Show Certificate',
  SHOW_ACTIONS_PANEL: 'Tizen: Show Actions Panel',

  CREATE_PROJECT: 'Tizen: Create Tizen Project',
  SET_WORKING_PROJECT: 'Tizen: Set as Working Project',
  ADD_REMOVE_DEPS: 'Tizen: Add/Remove Dependencies',

  BUILD_PROJECT: 'Tizen: Build Project',
  SET_BUILD_MODE: 'Tizen: Set Tizen build mode',
  SET_COMPILER: 'Tizen: Set Tizen Compiler',
  SET_ARCH: 'Tizen: Set Tizen Architecture',

  RUN_PROJECT: 'Tizen: Run Project',
  DEBUG_PROJECT: 'Tizen: Debug Project',
  RUN_TV_WEB_SIMULATOR: 'Tizen: Run as TV Web Simulator Application',

  DEVICE_MANAGER: 'Tizen: Device Manager',
  EMULATOR_MANAGER: 'Tizen: Emulator Manager',
  PACKAGE_MANAGER: 'Tizen: Package Manager',
  CREATE_CERTIFICATE: 'Tizen: Create Certificate',
  REMOTE_DEVICES: 'Tizen: Remote Devices',

  RUN_DIAGNOSTICS: 'Tizen: Run .NET Diagnostics',
  RESET_ENGINE: 'Tizen: Reset Engine',
  SET_ANALYTICS: 'Tizen: Set Analytics logging option',
  IMPORT_WGT: 'Tizen: Import WGT as Web Project',
} as const;

export type TizenCommand = typeof TIZEN_COMMANDS[keyof typeof TIZEN_COMMANDS];

export class TizenHelper {
  private workbench: Workbench;

  constructor() {
    this.workbench = new Workbench();
  }

  /**
   * webview iframe 에서 메인 VS Code 창으로 포커스를 되돌립니다.
   * Command Palette 키보드 단축키가 iframe 에 가로막히지 않도록 반드시 호출해야 합니다.
   */
  async focusMainWindow(): Promise<void> {
    const driver = VSBrowser.instance.driver;
    await driver.switchTo().defaultContent();
    await driver.sleep(200);
    try {
      const statusBar = await driver.findElement(By.css('.statusbar'));
      await statusBar.click();
    } catch {
      try {
        await driver.findElement(By.css('.monaco-workbench')).click();
      } catch {
        // 클릭할 요소가 없으면 무시
      }
    }
    await driver.sleep(200);
  }

  /**
   * webview/overlay 를 해제하고 Command Palette 로 커맨드를 실행합니다.
   * ElementNotInteractableError 발생 시 최대 retries 만큼 재시도합니다.
   */
  /**
   * View 메뉴 클릭으로 Command Palette 를 열어 커맨드를 실행합니다.
   * 키보드 단축키(F1) 대신 DOM 클릭을 사용하므로 WebView/Secondary Sidebar 가
   * focus 를 잡고 있어도 영향받지 않습니다.
   */
  async executeCommand(command: string, retries = 2): Promise<void> {
    const driver = VSBrowser.instance.driver;

    for (let attempt = 0; attempt <= retries; attempt++) {
      try {
        // 이전 테스트에서 열린 WebView 에디터를 닫아 포커스를 확보합니다
        await this.closeAllEditors();

        const prompt = await this.openCommandPalette();
        await prompt.setText(`>${command}`);
        await driver.sleep(600);
        await prompt.confirm();
        await driver.sleep(1000);
        return;
      } catch (err) {
        if (attempt === retries) throw err;
        try { await driver.actions().sendKeys(Key.ESCAPE).perform(); } catch {}
        await driver.sleep(1000);
      }
    }
  }

  /**
   * Command Palette 에서 특정 커맨드가 존재하는지 확인합니다.
   * 정확한 커맨드 텍스트로 검색해 QuickPick 의 가시 영역 문제를 피합니다.
   */
  /**
   * Command Palette 를 열어 InputBox 를 반환합니다.
   * 열기 전에 WebView 에서 메인 창으로 포커스를 되돌립니다.
   */
  private async openCommandPalette(): Promise<ReturnType<Workbench['openCommandPrompt']>> {
    const driver = VSBrowser.instance.driver;
    await driver.switchTo().defaultContent();
    await driver.sleep(200);

    // 상태바 클릭으로 VS Code 메인 창에 포커스를 줍니다
    try {
      await driver.findElement(By.css('.statusbar')).click();
    } catch {
      try { await driver.findElement(By.css('.monaco-workbench')).click(); } catch {}
    }
    await driver.sleep(300);

    return this.workbench.openCommandPrompt();
  }

  async hasCommand(command: string): Promise<boolean> {
    const driver = VSBrowser.instance.driver;
    try {
      const input = await this.openCommandPalette();
      await input.setText(`>${command}`);
      await driver.sleep(600);
      const picks = await input.getQuickPicks();
      const labels = await Promise.all(picks.map(p => p.getLabel()));
      await input.cancel();
      await driver.sleep(300);
      return labels.some(l => l === command);
    } catch {
      try { await driver.actions().sendKeys(Key.ESCAPE).perform(); } catch {}
      return false;
    }
  }

  /**
   * ">Tizen:" 으로 Command Palette 를 검색해 보이는 커맨드 목록을 반환합니다.
   */
  async getTizenCommands(): Promise<string[]> {
    const driver = VSBrowser.instance.driver;

    const input = await this.openCommandPalette();
    await input.setText('>Tizen:');
    await driver.sleep(800);

    const quickPicks = await input.getQuickPicks();
    const commands: string[] = [];
    for (const pick of quickPicks) {
      commands.push(await pick.getLabel());
    }

    await input.cancel();
    await driver.sleep(300);
    return commands;
  }

  /**
   * Activity Bar 에서 Tizen 뷰 컨트롤을 찾아 엽니다.
   */
  async openTizenView(): Promise<SideBarView | undefined> {
    await this.focusMainWindow();
    const activityBar = new ActivityBar();
    const viewControls = await activityBar.getViewControls();

    for (const control of viewControls) {
      const title = await control.getTitle();
      if (title.toLowerCase().includes('tizen')) {
        await control.openView();
        await VSBrowser.instance.driver.sleep(1000);
        return new SideBarView();
      }
    }
    return undefined;
  }

  /**
   * 열린 에디터 탭을 모두 닫습니다.
   */
  async closeAllEditors(): Promise<void> {
    const driver = VSBrowser.instance.driver;
    await driver.switchTo().defaultContent();
    await driver.actions().sendKeys(Key.ESCAPE).perform();
    await driver.sleep(200);

    try {
      const editorView = await this.workbench.getEditorView();
      await editorView.closeAllEditors();
      await driver.sleep(300);
    } catch {
      // 열린 에디터가 없는 경우 무시
    }
  }

  /**
   * 알림(notification) 메시지가 나타날 때까지 대기합니다.
   */
  async waitForNotification(textContains: string, timeoutMs = 30000): Promise<boolean> {
    const driver = VSBrowser.instance.driver;
    const endTime = Date.now() + timeoutMs;

    while (Date.now() < endTime) {
      const notifications = await this.workbench.getNotifications();
      for (const notif of notifications) {
        const message = await notif.getMessage();
        if (message.toLowerCase().includes(textContains.toLowerCase())) {
          return true;
        }
      }
      await driver.sleep(500);
    }
    return false;
  }

  /**
   * 현재 열린 InputBox 에서 텍스트를 입력하고 확인합니다.
   */
  async fillInputAndConfirm(text: string): Promise<void> {
    const input = await InputBox.create();
    await input.setText(text);
    await input.confirm();
    await VSBrowser.instance.driver.sleep(500);
  }

  /**
   * 현재 열린 QuickPick 에서 label 이 포함된 항목을 선택합니다.
   */
  async selectQuickPickItem(label: string): Promise<void> {
    const input = await InputBox.create();
    const picks = await input.getQuickPicks();

    for (const pick of picks) {
      const pickLabel = await pick.getLabel();
      if (pickLabel.includes(label)) {
        await pick.select();
        await VSBrowser.instance.driver.sleep(500);
        return;
      }
    }
    throw new Error(`QuickPick item not found: "${label}"`);
  }

  /**
   * iframe 기반 webview 가 나타날 때까지 기다립니다.
   */
  async waitForWebview(timeoutMs = 10000): Promise<WebElement | null> {
    const driver = VSBrowser.instance.driver;
    try {
      return await driver.wait(
        until.elementLocated(By.css('iframe.webview')),
        timeoutMs
      );
    } catch {
      return null;
    }
  }

  /**
   * 열려있는 에디터 탭 제목 목록을 반환합니다.
   */
  async getOpenEditorTitles(): Promise<string[]> {
    const editorView = await this.workbench.getEditorView();
    return editorView.getOpenEditorTitles();
  }

  /**
   * "Tizen: Set SDK Path" 커맨드를 실행하고 ~/.tizen.path.config 경로를 자동 입력합니다.
   */
  async setSdkPath(): Promise<string> {
    const sdkPath = getTizenSdkPath();
    if (!sdkPath) {
      throw new Error('~/.tizen.path.config 를 읽을 수 없거나 url 필드가 없습니다.');
    }

    await this.closeAllEditors();
    await VSBrowser.instance.driver.sleep(500);

    await this.executeCommand(TIZEN_COMMANDS.SET_SDK_PATH);
    await VSBrowser.instance.driver.sleep(1000);

    const input = await InputBox.create(8000);
    await input.setText(sdkPath);
    await input.confirm();
    await VSBrowser.instance.driver.sleep(1000);

    return sdkPath;
  }
}
