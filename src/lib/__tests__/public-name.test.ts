/**
 * @vitest-environment node
 */
import { ORG } from '@/config/org';
import { chosenPublicName, publicSellerName } from '@/lib/public-name';

describe('chosenPublicName', () => {
  it('is the name the person typed', () => {
    expect(chosenPublicName('Velo-Werkstatt Wipkingen')).toBe('Velo-Werkstatt Wipkingen');
    expect(chosenPublicName('  Sam  ')).toBe('Sam');
  });

  it('is null when they typed none', () => {
    expect(chosenPublicName(null)).toBeNull();
    expect(chosenPublicName(undefined)).toBeNull();
    expect(chosenPublicName('')).toBeNull();
    expect(chosenPublicName('   ')).toBeNull();
  });
});

describe('publicSellerName', () => {
  it('is the chosen name of a private seller', () => {
    expect(publicSellerName({ displayName: 'Sam', isShop: false })).toBe('Sam');
  });

  it('is null for a private seller who chose none: the page shows the neutral label', () => {
    expect(publicSellerName({ displayName: null, isShop: false })).toBeNull();
    expect(publicSellerName({ displayName: '  ' })).toBeNull();
  });

  it("is the organisation for evig's own stock, whatever the account says", () => {
    expect(publicSellerName({ displayName: null, isShop: true })).toBe(ORG.name);
    expect(publicSellerName({ displayName: 'Somebody', isShop: true })).toBe(ORG.name);
  });

  it('has no way to receive an account name', () => {
    // The source type has two fields and neither is the account name. A caller
    // that passes one more key does not change the answer.
    const withAccount = { displayName: null, isShop: false, name: 'Account Name' };
    expect(publicSellerName(withAccount)).toBeNull();
  });
});
