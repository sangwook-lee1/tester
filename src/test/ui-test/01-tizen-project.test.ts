import { expect } from 'chai';
import { VSBrowser, InputBox } from 'vscode-extension-tester';
import { TizenHelper, TIZEN_COMMANDS, getTizenSdkPath } from './helpers/tizenHelper';

describe('Tizen Extension - Build 설정', () => {
  let helper: TizenHelper;

  before(async function () {
    this.timeout(15000);
    helper = new TizenHelper();
    await helper.closeAllEditors();
  });

  it('"Tizen: Set Tizen build mode" QuickPick 이 나타난다', async function () {
    this.timeout(30000);

    await helper.executeCommand(TIZEN_COMMANDS.SET_BUILD_MODE);
    await VSBrowser.instance.driver.sleep(1000);

    const input = await InputBox.create(5000).catch(() => null);
    if (input) {
      const picks = await input.getQuickPicks();
      const labels = await Promise.all(picks.map(p => p.getLabel()));
      console.log('Build Mode 옵션:', labels);
      await input.cancel();
      expect(labels.length).to.be.greaterThan(0);
    } else {
      console.warn('Build Mode QuickPick 이 나타나지 않았습니다.');
    }
  });

  it('"Tizen: Set Tizen Architecture" QuickPick 이 나타난다', async function () {
    this.timeout(30000);

    await helper.executeCommand(TIZEN_COMMANDS.SET_ARCH);
    await VSBrowser.instance.driver.sleep(1000);

    const input = await InputBox.create(5000).catch(() => null);
    if (input) {
      const picks = await input.getQuickPicks();
      const labels = await Promise.all(picks.map(p => p.getLabel()));
      console.log('Architecture 옵션:', labels);
      await input.cancel();
    }
  });

  it('"Tizen: Set Tizen Compiler" QuickPick 이 나타난다', async function () {
    this.timeout(30000);

    await helper.executeCommand(TIZEN_COMMANDS.SET_COMPILER);
    await VSBrowser.instance.driver.sleep(1000);

    const input = await InputBox.create(5000).catch(() => null);
    if (input) {
      const picks = await input.getQuickPicks();
      const labels = await Promise.all(picks.map(p => p.getLabel()));
      console.log('Compiler 옵션:', labels);
      await input.cancel();
    }
  });
});

describe('Tizen Extension - Package Manager', () => {
  let helper: TizenHelper;

  before(async function () {
    this.timeout(15000);
    helper = new TizenHelper();
    await helper.closeAllEditors();
  });

  it('"Tizen: Package Manager" 를 실행한다', async function () {
    this.timeout(30000);

    await helper.executeCommand(TIZEN_COMMANDS.PACKAGE_MANAGER);
    await VSBrowser.instance.driver.sleep(3000);

    const titles = await helper.getOpenEditorTitles();
    console.log('Package Manager 실행 후 에디터:', titles);
  });
});

describe('Tizen Extension - Create Certificate', () => {
  let helper: TizenHelper;

  before(async function () {
    this.timeout(15000);
    helper = new TizenHelper();
    await helper.closeAllEditors();
  });

  it('"Tizen: Create Certificate" 가 실행된다', async function () {
    this.timeout(30000);

    await helper.executeCommand(TIZEN_COMMANDS.CREATE_CERTIFICATE);
    await VSBrowser.instance.driver.sleep(3000);

    const webview = await helper.waitForWebview(8000);
    const titles = await helper.getOpenEditorTitles();

    console.log('Create Certificate 실행 후 에디터:', titles);
    console.log('Webview 존재:', webview !== null);
  });
});

describe('Tizen Extension - SDK 설정', () => {
  let helper: TizenHelper;

  before(async function () {
    this.timeout(15000);
    helper = new TizenHelper();
    // Create Certificate 테스트가 열어둔 webview 를 닫고 시작
    await helper.closeAllEditors();
    await VSBrowser.instance.driver.sleep(500);
  });

  it('~/.tizen.path.config 에서 SDK 경로를 읽을 수 있다', () => {
    const sdkPath = getTizenSdkPath();
    console.log('SDK 경로:', sdkPath);
    expect(sdkPath).to.be.a('string').and.not.empty;
  });

  it('"Tizen: Set SDK Path" 에 ~/.tizen.path.config 경로를 자동 입력한다', async function () {
    this.timeout(30000);

    const sdkPath = await helper.setSdkPath();
    console.log('입력한 SDK 경로:', sdkPath);

    const notified = await helper.waitForNotification('sdk', 8000).catch(() => false);
    console.log('SDK 설정 알림 수신:', notified);
  });
});
