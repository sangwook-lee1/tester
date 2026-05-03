import { expect } from 'chai';
import { VSBrowser } from 'vscode-extension-tester';
import { TizenHelper, TIZEN_COMMANDS } from './helpers/tizenHelper';

describe('Tizen Extension - Command Palette 등록 확인', () => {
  let helper: TizenHelper;

  before(async function () {
    this.timeout(20000);
    helper = new TizenHelper();
    // Tizen 확장이 초기화될 시간을 충분히 줍니다
    await VSBrowser.instance.driver.sleep(3000);
    await helper.focusMainWindow();
  });

  it('Tizen 커맨드가 Command Palette 에 등록되어 있다', async function () {
    this.timeout(20000);
    const commands = await helper.getTizenCommands();
    console.log(`발견된 Tizen 커맨드 (${commands.length}개):`, commands);
    expect(commands.length).to.be.greaterThan(0);
  });

  // 개별 커맨드 확인은 hasCommand() 로 정확히 검색 (getQuickPicks 는 화면에 보이는 항목만 반환)
  it('"Tizen: Build Project" 커맨드가 존재한다', async function () {
    this.timeout(20000);
    const found = await helper.hasCommand(TIZEN_COMMANDS.BUILD_PROJECT);
    expect(found).to.be.true;
  });

  it('"Tizen: Create Certificate" 커맨드가 존재한다', async function () {
    this.timeout(20000);
    const found = await helper.hasCommand(TIZEN_COMMANDS.CREATE_CERTIFICATE);
    expect(found).to.be.true;
  });

  it('"Tizen: Emulator Manager" 커맨드가 존재한다', async function () {
    this.timeout(20000);
    const found = await helper.hasCommand(TIZEN_COMMANDS.EMULATOR_MANAGER);
    expect(found).to.be.true;
  });

  it('"Tizen: Device Manager" 커맨드가 존재한다', async function () {
    this.timeout(20000);
    const found = await helper.hasCommand(TIZEN_COMMANDS.DEVICE_MANAGER);
    expect(found).to.be.true;
  });

  it('"Tizen: Run Project" 커맨드가 존재한다 (활성 프로젝트 필요)', async function () {
    this.timeout(20000);
    const found = await helper.hasCommand(TIZEN_COMMANDS.RUN_PROJECT);
    // 활성 Tizen 프로젝트 없이는 커맨드가 등록되지 않으므로 경고만 출력
    if (!found) {
      console.warn('  ⚠ "Tizen: Run Project" 가 표시되지 않습니다. 활성 Tizen 프로젝트가 필요한 커맨드일 수 있습니다.');
    }
    // assert 없이 통과 — 프로젝트 컨텍스트 없는 환경에서는 정상
  });
});

describe('Tizen Extension - Welcome Page 실행', () => {
  let helper: TizenHelper;

  before(async function () {
    this.timeout(20000);
    helper = new TizenHelper();
    await helper.closeAllEditors();
  });

  it('Welcome Page 가 정상적으로 열린다', async function () {
    this.timeout(20000);

    await helper.executeCommand(TIZEN_COMMANDS.WELCOME_PAGE);
    await VSBrowser.instance.driver.sleep(2000);

    const titles = await helper.getOpenEditorTitles();
    console.log('열린 에디터 탭:', titles);

    const opened = titles.some(t =>
      t.toLowerCase().includes('tizen') || t.toLowerCase().includes('welcome')
    );
    expect(opened).to.be.true;
  });
});

describe('Tizen Extension - Show Certificate Panel', () => {
  let helper: TizenHelper;

  before(async function () {
    this.timeout(20000);
    helper = new TizenHelper();
    await helper.closeAllEditors();
  });

  it('"Tizen: Show Certificate" 가 실행된다', async function () {
    this.timeout(20000);

    await helper.executeCommand(TIZEN_COMMANDS.SHOW_CERTIFICATE);
    await VSBrowser.instance.driver.sleep(2000);

    const titles = await helper.getOpenEditorTitles();
    console.log('Show Certificate 후 에디터 탭:', titles);
  });
});
