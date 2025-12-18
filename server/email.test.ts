import { describe, it, expect } from 'vitest';
import { validateSendGridKey } from './email';

describe('SendGrid Integration', () => {
  it('should have valid SendGrid API key configured', async () => {
    const isValid = await validateSendGridKey();
    expect(isValid).toBe(true);
  }, 10000); // 10 second timeout for API call
});
