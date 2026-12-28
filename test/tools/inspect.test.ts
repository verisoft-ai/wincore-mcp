import { describe, it, expect, vi } from 'vitest';
import { registerInspectTools } from '../../src/tools/inspect.js';
import { createMockServer } from '../fixtures/server.js';
import { createMockSession } from '../fixtures/session.js';

const ELEM_ID = 'el-inspect-1';

describe('inspect tools', () => {
    describe('get_element_info', () => {
        it('fetches UIA properties and returns structured JSON', async () => {
            const server = createMockServer();
            const { session, mockBrowser } = createMockSession();
            mockBrowser.getElementAttribute = vi.fn()
                .mockResolvedValueOnce('OK') // Name
                .mockResolvedValueOnce('OkButton') // AutomationId
                .mockResolvedValueOnce('Button') // ClassName
                .mockResolvedValueOnce('ControlType.Button') // ControlType
                .mockResolvedValueOnce('True'); // IsEnabled
            registerInspectTools(server, session);

            const result = await server.call('get_element_info', { elementId: ELEM_ID }) as any;

            expect(mockBrowser.getElementAttribute).toHaveBeenCalledWith(ELEM_ID, 'Name');
            expect(mockBrowser.getElementAttribute).toHaveBeenCalledWith(ELEM_ID, 'AutomationId');
            expect(mockBrowser.getElementAttribute).toHaveBeenCalledWith(ELEM_ID, 'ClassName');
            expect(mockBrowser.getElementAttribute).toHaveBeenCalledWith(ELEM_ID, 'ControlType');
            expect(mockBrowser.getElementAttribute).toHaveBeenCalledWith(ELEM_ID, 'IsEnabled');

            const info = JSON.parse(result.content[0].text);
            expect(info.elementId).toBe(ELEM_ID);
            expect(info.name).toBe('OK');
            expect(info.automationId).toBe('OkButton');
            expect(info.className).toBe('Button');
            expect(info.controlType).toBe('ControlType.Button');
            expect(info.isEnabled).toBe('True');
            expect(Array.isArray(info.suggestedSelectors)).toBe(true);
            expect(result.isError).toBeUndefined();
        });

        it('includes accessibility id selector when AutomationId is present', async () => {
            const server = createMockServer();
            const { session, mockBrowser } = createMockSession();
            mockBrowser.getElementAttribute = vi.fn()
                .mockResolvedValueOnce('Submit')
                .mockResolvedValueOnce('SubmitBtn')
                .mockResolvedValueOnce(null)
                .mockResolvedValueOnce('ControlType.Button')
                .mockResolvedValueOnce('True');
            registerInspectTools(server, session);

            const result = await server.call('get_element_info', { elementId: ELEM_ID }) as any;
            const info = JSON.parse(result.content[0].text);

            const accessibilityIdSuggestion = info.suggestedSelectors.find(
                (s: any) => s.strategy === 'accessibility id'
            );
            expect(accessibilityIdSuggestion).toBeDefined();
            expect(accessibilityIdSuggestion.selector).toBe('SubmitBtn');
            expect(accessibilityIdSuggestion.reliability).toBe('high');
        });

        it('returns isError when there is no session', async () => {
            const server = createMockServer();
            const { session } = createMockSession();
            session.getDriver = vi.fn(() => { throw new Error('No active session'); });
            registerInspectTools(server, session);

            const result = await server.call('get_element_info', { elementId: ELEM_ID }) as any;

            expect(result.isError).toBe(true);
            expect(result.content[0].text).toContain('No active session');
        });
    });
});
