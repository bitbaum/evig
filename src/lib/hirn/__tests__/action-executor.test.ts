import { validateExecuteActionInput } from '../action-executor-contracts';

describe('hirn action executor contracts', () => {
  it('validates supported action payload envelope', () => {
    const parsed = validateExecuteActionInput({
      actionId: 'a1',
      actionType: 'create_task',
      payload: { title: 'Inbox leeren' },
    });

    expect(parsed.success).toBe(true);
  });

  it('blocks unknown action type', () => {
    const parsed = validateExecuteActionInput({
      actionId: 'a1',
      actionType: 'do_magic',
      payload: {},
    });

    expect(parsed.success).toBe(false);
  });
});
