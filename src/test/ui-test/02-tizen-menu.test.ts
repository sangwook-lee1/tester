import { expect } from 'chai';
import { VSBrowser, ActivityBar } from 'vscode-extension-tester';
import { TizenHelper, TIZEN_COMMANDS } from './helpers/tizenHelper';

describe('Tizen Extension - Activity Bar 뷰', () => {
  let helper: TizenHelper;

  before(async function () {
    this.timeout(15000);
    helper = new TizenHelper();
    await helper.closeAllEditors();
    await VSBrowser.instance.driver.sleep(1000);
  });

  it('Activity Bar 에 Tizen 뷰 컨트롤이 있다', async function () {
    this.timeout(15000);

    const activityBar = new ActivityBar();
    const controls = await activityBar.getViewControls();
    const titles = await Promise.all(controls.map(c => c.getTitle()));

    console.log('Activity Bar 항목:', titles);

    const hasTizen = titles.some(t => t.toLowerCase().includes('tizen'));
    expect(hasTizen).to.be.true;
  });

  it('Tizen Activity Bar 클릭 시 Side Bar 가 열린다', async function () {
    this.timeout(20000);

    const sideBar = await helper.openTizenView();
    expect(sideBar).to.not.be.undefined;

    if (sideBar) {
      const content = await sideBar.getContent();
      const sections = await content.getSections();
      console.log(`Tizen Side Bar 섹션 수: ${sections.length}`);
      expect(sections.length).to.be.greaterThanOrEqual(1);
    }
  });
});

describe('Tizen Extension - Show Panel 커맨드', () => {
  let helper: TizenHelper;

  before(async function () {
    this.timeout(15000);
    helper = new TizenHelper();
    await helper.closeAllEditors();
  });

  it('"Tizen: Show Device" 를 실행한다', async function () {
    this.timeout(20000);
    await helper.executeCommand(TIZEN_COMMANDS.SHOW_DEVICE);
    await VSBrowser.instance.driver.sleep(2000);
    const titles = await helper.getOpenEditorTitles();
    console.log('Show Device 후 에디터:', titles);
  });

  it('"Tizen: Show Emulator" 를 실행한다', async function () {
    this.timeout(20000);
    await helper.executeCommand(TIZEN_COMMANDS.SHOW_EMULATOR);
    await VSBrowser.instance.driver.sleep(2000);
    const titles = await helper.getOpenEditorTitles();
    console.log('Show Emulator 후 에디터:', titles);
  });

  it('"Tizen: Show Device Log" 를 실행한다', async function () {
    this.timeout(20000);
    await helper.executeCommand(TIZEN_COMMANDS.SHOW_DEVICE_LOG);
    await VSBrowser.instance.driver.sleep(2000);
    const titles = await helper.getOpenEditorTitles();
    console.log('Show Device Log 후 에디터:', titles);
  });

  it('"Tizen: Show Actions Panel" 를 실행한다', async function () {
    this.timeout(20000);
    await helper.executeCommand(TIZEN_COMMANDS.SHOW_ACTIONS_PANEL);
    await VSBrowser.instance.driver.sleep(2000);
    const titles = await helper.getOpenEditorTitles();
    console.log('Show Actions Panel 후 에디터:', titles);
  });
});

describe('Tizen Extension - Emulator/Device Manager 실행', () => {
  let helper: TizenHelper;

  before(async function () {
    this.timeout(15000);
    helper = new TizenHelper();
    await helper.closeAllEditors();
  });

  it('"Tizen: Emulator Manager" 를 실행한다', async function () {
    this.timeout(30000);

    await helper.executeCommand(TIZEN_COMMANDS.EMULATOR_MANAGER);
    await VSBrowser.instance.driver.sleep(3000);

    const titles = await helper.getOpenEditorTitles();
    console.log('Emulator Manager 실행 후 에디터:', titles);
  });

  it('"Tizen: Device Manager" 를 실행한다', async function () {
    this.timeout(30000);

    await helper.executeCommand(TIZEN_COMMANDS.DEVICE_MANAGER);
    await VSBrowser.instance.driver.sleep(3000);

    const titles = await helper.getOpenEditorTitles();
    console.log('Device Manager 실행 후 에디터:', titles);
  });

  it('"Tizen: Remote Devices" 를 실행한다', async function () {
    this.timeout(30000);

    await helper.executeCommand(TIZEN_COMMANDS.REMOTE_DEVICES);
    await VSBrowser.instance.driver.sleep(3000);

    const titles = await helper.getOpenEditorTitles();
    console.log('Remote Devices 실행 후 에디터:', titles);
  });
});
