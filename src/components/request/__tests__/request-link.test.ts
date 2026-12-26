import { NOTE_MAX, readRequestLink } from '../request-link';

describe('readRequestLink', () => {
  it('reads the choice alone', () => {
    expect(readRequestLink('#request-mine', 'request')).toEqual({ value: 'mine', note: null });
  });

  it('reads the message Loki has written', () => {
    const note =
      'My computer: Dell Latitude 5420\nWhat I need: one 32 GB module? (260 pins) & more';
    const hash = `#request-mine?${new URLSearchParams({ note })}`;
    expect(readRequestLink(hash, 'request')).toEqual({ value: 'mine', note });
  });

  it('cuts a message that is too long for the form', () => {
    const hash = `#request-mine?note=${'a'.repeat(NOTE_MAX + 50)}`;
    expect(readRequestLink(hash, 'request')?.note).toHaveLength(NOTE_MAX);
  });

  it('leaves other links alone', () => {
    expect(readRequestLink('', 'request')).toBeNull();
    expect(readRequestLink('#configurations', 'request')).toBeNull();
    expect(readRequestLink('#request', 'request')).toBeNull();
  });
});
