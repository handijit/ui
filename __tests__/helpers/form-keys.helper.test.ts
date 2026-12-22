import { focusFirstInvalid, isMainActionKey } from '../../src/helpers/form-keys.helper';

const key = (
  target: EventTarget | null,
  extra: Partial<Parameters<typeof isMainActionKey>[0]> = {},
) => ({
  key: 'Enter',
  ctrlKey: false,
  metaKey: false,
  shiftKey: false,
  altKey: false,
  defaultPrevented: false,
  target,
  ...extra,
});

const input = (type = 'text'): HTMLInputElement => {
  const element = document.createElement('input');
  element.type = type;
  return element;
};

describe('isMainActionKey (TASARIM §5, the Enter rule)', () => {
  it('Enter in a one-line field runs the main action', () => {
    expect(isMainActionKey(key(input()))).toBe(true);
    expect(isMainActionKey(key(input('email')))).toBe(true);
  });

  it('Enter in a multi-line field is a new line; Ctrl/Cmd+Enter runs the action', () => {
    const area = document.createElement('textarea');
    expect(isMainActionKey(key(area))).toBe(false);
    expect(isMainActionKey(key(area, { ctrlKey: true }))).toBe(true);
    expect(isMainActionKey(key(area, { metaKey: true }))).toBe(true);
  });

  it('leaves Enter to checkboxes, buttons, an open picker, Shift, a taken key and a composition', () => {
    expect(isMainActionKey(key(input('checkbox')))).toBe(false);
    expect(isMainActionKey(key(document.createElement('button')))).toBe(false);
    const picker = input();
    picker.setAttribute('aria-expanded', 'true');
    expect(isMainActionKey(key(picker))).toBe(false);
    expect(isMainActionKey(key(input(), { shiftKey: true }))).toBe(false);
    expect(isMainActionKey(key(input(), { defaultPrevented: true }))).toBe(false);
    expect(isMainActionKey(key(input(), { isComposing: true }))).toBe(false);
    expect(isMainActionKey(key(input(), { nativeEvent: { isComposing: true } }))).toBe(false);
    expect(isMainActionKey(key(input(), { nativeEvent: {} }))).toBe(true);
    expect(isMainActionKey(key(input(), { altKey: true }))).toBe(false);
    expect(isMainActionKey(key(input(), { key: 'a' }))).toBe(false);
  });
});

describe('focusFirstInvalid', () => {
  it('focuses the first invalid field and says whether there was one', () => {
    const form = document.createElement('form');
    const good = input();
    const bad = input();
    bad.setAttribute('aria-invalid', 'true');
    const worse = input();
    worse.setAttribute('aria-invalid', 'true');
    form.append(good, bad, worse);
    document.body.append(form);

    expect(focusFirstInvalid(form)).toBe(true);
    expect(document.activeElement).toBe(bad);
    expect(focusFirstInvalid(document.createElement('form'))).toBe(false);
    form.remove();
  });

  it('goes to the tab stop of an invalid group, whose box takes no focus', () => {
    const form = document.createElement('form');
    form.innerHTML =
      '<div role="radiogroup" aria-invalid="true"><button tabindex="-1">A</button><button tabindex="0">B</button></div><input aria-invalid="true">';
    document.body.append(form);

    expect(focusFirstInvalid(form)).toBe(true);
    expect(document.activeElement?.textContent).toBe('B');
    form.remove();
  });
});
