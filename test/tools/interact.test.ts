import { describe, it, expect, vi } from 'vitest';
import { registerInteractTools } from '../../src/tools/interact.js';
import { createMockServer } from '../fixtures/server.js';
import { createMockSession } from '../fixtures/session.js';

const ELEM_ID = 'abc-123';

describe('interact tools', () => {
    describe('click_element', () => {
        it('calls driver.elementClick() and returns "clicked"', async () => {
            const server = createMockServer();
            const { session, mockBrowser } = createMockSession();
            registerInteractTools(server, session);

            const result = await server.call('click_element', { elementId: ELEM_ID }) as any;

            expect(mockBrowser.elementClick).toHaveBeenCalledWith(ELEM_ID);
            expect(result.content[0].text).toBe('clicked');
            expect(result.isError).toBeUndefined();
        });

        it('returns isError when click throws', async () => {
            const server = createMockServer();
            const { session, mockBrowser } = createMockSession();
            mockBrowser.elementClick = vi.fn().mockRejectedValue(new Error('Element stale'));
            registerInteractTools(server, session);

            const result = await server.call('click_element', { elementId: ELEM_ID }) as any;

            expect(result.isError).toBe(true);
            expect(result.content[0].text).toContain('Element stale');
        });
    });

    describe('set_value', () => {
        it('calls elementClear then elementSendKeys with the provided value', async () => {
            const server = createMockServer();
            const { session, mockBrowser } = createMockSession();
            registerInteractTools(server, session);

            const result = await server.call('set_value', { elementId: ELEM_ID, value: 'hello world' }) as any;

            expect(mockBrowser.elementClear).toHaveBeenCalledWith(ELEM_ID);
            expect(mockBrowser.elementSendKeys).toHaveBeenCalledWith(ELEM_ID, 'hello world');
            expect(mockBrowser.elementClear.mock.invocationCallOrder[0])
                .toBeLessThan(mockBrowser.elementSendKeys.mock.invocationCallOrder[0]);
            expect(result.content[0].text).toBe('value set');
        });

        it('returns isError on failure', async () => {
            const server = createMockServer();
            const { session, mockBrowser } = createMockSession();
            mockBrowser.elementSendKeys = vi.fn().mockRejectedValue(new Error('elementSendKeys failed'));
            registerInteractTools(server, session);

            const result = await server.call('set_value', { elementId: ELEM_ID, value: 'x' }) as any;

            expect(result.isError).toBe(true);
        });
    });

    describe('clear_element', () => {
        it('calls driver.elementClear() and returns "cleared"', async () => {
            const server = createMockServer();
            const { session, mockBrowser } = createMockSession();
            registerInteractTools(server, session);

            const result = await server.call('clear_element', { elementId: ELEM_ID }) as any;

            expect(mockBrowser.elementClear).toHaveBeenCalledWith(ELEM_ID);
            expect(result.content[0].text).toBe('cleared');
        });

        it('returns isError on failure', async () => {
            const server = createMockServer();
            const { session, mockBrowser } = createMockSession();
            mockBrowser.elementClear = vi.fn().mockRejectedValue(new Error('elementClear failed'));
            registerInteractTools(server, session);

            const result = await server.call('clear_element', { elementId: ELEM_ID }) as any;

            expect(result.isError).toBe(true);
        });
    });

    describe('get_text', () => {
        it('calls driver.getElementText() and returns the text', async () => {
            const server = createMockServer();
            const { session, mockBrowser } = createMockSession();
            mockBrowser.getElementText = vi.fn().mockResolvedValue('Hello World');
            registerInteractTools(server, session);

            const result = await server.call('get_text', { elementId: ELEM_ID }) as any;

            expect(mockBrowser.getElementText).toHaveBeenCalledWith(ELEM_ID);
            expect(result.content[0].text).toBe('Hello World');
        });

        it('returns isError on failure', async () => {
            const server = createMockServer();
            const { session, mockBrowser } = createMockSession();
            mockBrowser.getElementText = vi.fn().mockRejectedValue(new Error('getElementText failed'));
            registerInteractTools(server, session);

            const result = await server.call('get_text', { elementId: ELEM_ID }) as any;

            expect(result.isError).toBe(true);
        });
    });

    describe('get_attribute', () => {
        it('calls driver.getElementAttribute() with the attribute name and returns the value', async () => {
            const server = createMockServer();
            const { session, mockBrowser } = createMockSession();
            mockBrowser.getElementAttribute = vi.fn().mockResolvedValue('MyButton');
            registerInteractTools(server, session);

            const result = await server.call('get_attribute', { elementId: ELEM_ID, attribute: 'Name' }) as any;

            expect(mockBrowser.getElementAttribute).toHaveBeenCalledWith(ELEM_ID, 'Name');
            expect(result.content[0].text).toBe('MyButton');
        });

        it('returns empty string when attribute value is null', async () => {
            const server = createMockServer();
            const { session, mockBrowser } = createMockSession();
            mockBrowser.getElementAttribute = vi.fn().mockResolvedValue(null);
            registerInteractTools(server, session);

            const result = await server.call('get_attribute', { elementId: ELEM_ID, attribute: 'AutomationId' }) as any;

            expect(result.content[0].text).toBe('');
        });
    });

    describe('is_element_displayed', () => {
        it('calls driver.isElementDisplayed() and returns "true"', async () => {
            const server = createMockServer();
            const { session, mockBrowser } = createMockSession();
            mockBrowser.isElementDisplayed = vi.fn().mockResolvedValue(true);
            registerInteractTools(server, session);

            const result = await server.call('is_element_displayed', { elementId: ELEM_ID }) as any;

            expect(mockBrowser.isElementDisplayed).toHaveBeenCalledWith(ELEM_ID);
            expect(result.content[0].text).toBe('true');
        });

        it('returns "false" when not displayed', async () => {
            const server = createMockServer();
            const { session, mockBrowser } = createMockSession();
            mockBrowser.isElementDisplayed = vi.fn().mockResolvedValue(false);
            registerInteractTools(server, session);

            const result = await server.call('is_element_displayed', { elementId: ELEM_ID }) as any;

            expect(result.content[0].text).toBe('false');
        });
    });

    describe('is_element_enabled', () => {
        it('calls driver.isElementEnabled() and returns "true"', async () => {
            const server = createMockServer();
            const { session, mockBrowser } = createMockSession();
            mockBrowser.isElementEnabled = vi.fn().mockResolvedValue(true);
            registerInteractTools(server, session);

            const result = await server.call('is_element_enabled', { elementId: ELEM_ID }) as any;

            expect(mockBrowser.isElementEnabled).toHaveBeenCalledWith(ELEM_ID);
            expect(result.content[0].text).toBe('true');
        });

        it('returns isError on failure', async () => {
            const server = createMockServer();
            const { session, mockBrowser } = createMockSession();
            mockBrowser.isElementEnabled = vi.fn().mockRejectedValue(new Error('isElementEnabled failed'));
            registerInteractTools(server, session);

            const result = await server.call('is_element_enabled', { elementId: ELEM_ID }) as any;

            expect(result.isError).toBe(true);
        });
    });

    describe('is_element_selected', () => {
        it('calls driver.isElementSelected() and returns the state', async () => {
            const server = createMockServer();
            const { session, mockBrowser } = createMockSession();
            mockBrowser.isElementSelected = vi.fn().mockResolvedValue(false);
            registerInteractTools(server, session);

            const result = await server.call('is_element_selected', { elementId: ELEM_ID }) as any;

            expect(mockBrowser.isElementSelected).toHaveBeenCalledWith(ELEM_ID);
            expect(result.content[0].text).toBe('false');
        });
    });
});
