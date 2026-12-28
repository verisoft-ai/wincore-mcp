import { vi } from 'vitest';
import type { AppiumSession } from '../../src/session.js';

const ELEMENT_KEY = 'element-6066-11e4-a52e-4f735466cecf';

export function createMockBrowser() {
    return {
        findElement: vi.fn().mockResolvedValue({ [ELEMENT_KEY]: 'mock-element-id' }),
        findElements: vi.fn().mockResolvedValue([{ [ELEMENT_KEY]: 'mock-element-id' }]),
        findElementFromElement: vi.fn().mockResolvedValue({ [ELEMENT_KEY]: 'child-element-id' }),
        elementClick: vi.fn().mockResolvedValue(undefined),
        elementClear: vi.fn().mockResolvedValue(undefined),
        elementSendKeys: vi.fn().mockResolvedValue(undefined),
        getElementText: vi.fn().mockResolvedValue('mock text'),
        getElementAttribute: vi.fn().mockResolvedValue('mock-value'),
        isElementDisplayed: vi.fn().mockResolvedValue(true),
        isElementEnabled: vi.fn().mockResolvedValue(true),
        isElementSelected: vi.fn().mockResolvedValue(true),
        executeScript: vi.fn().mockResolvedValue(undefined),
        takeScreenshot: vi.fn().mockResolvedValue('base64screenshot'),
        getPageSource: vi.fn().mockResolvedValue('<xml><root/></xml>'),
        getWindowRect: vi.fn().mockResolvedValue({ x: 0, y: 0, width: 1024, height: 768 }),
        getWindowHandles: vi.fn().mockResolvedValue(['handle-1', 'handle-2']),
        switchToWindow: vi.fn().mockResolvedValue(undefined),
        switchToFrame: vi.fn().mockResolvedValue(undefined),
        navigateTo: vi.fn().mockResolvedValue(undefined),
    };
}

export function createMockSession() {
    const mockBrowser = createMockBrowser();
    const session = {
        getDriver: vi.fn().mockReturnValue(mockBrowser),
        isActive: vi.fn().mockReturnValue(true),
        create: vi.fn().mockResolvedValue(undefined),
        delete: vi.fn().mockResolvedValue(undefined),
    } as unknown as AppiumSession;
    return { session, mockBrowser };
}
