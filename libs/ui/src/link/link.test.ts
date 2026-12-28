import { describe, expect, it } from 'vitest';

import { externalRel, isExternalHref, withExternalSource } from './link.utils';

const outbound = {
  utmSource: 'gmzcodes',
  utmMedium: 'referral',
  siteHost: 'gmzcodes.com',
};

describe('isExternalHref', () => {
  it('treats absolute schemes and protocol-relative URLs as external', () => {
    expect(isExternalHref('mailto:hola@example.com')).toBe(true);
    expect(isExternalHref('https://gmzcodes.com/blog/')).toBe(true);
    expect(isExternalHref('http://example.com')).toBe(true);
    expect(isExternalHref('//cdn.example.com/a')).toBe(true);
    expect(isExternalHref('tel:+376000000')).toBe(true);
  });

  it('keeps site paths and hashes internal', () => {
    expect(isExternalHref('/blog/')).toBe(false);
    expect(isExternalHref('#section')).toBe(false);
    expect(isExternalHref('?card=1')).toBe(false);
    expect(isExternalHref('terms')).toBe(false);
  });
});

describe('externalRel', () => {
  it('always includes noopener and noreferrer', () => {
    expect(externalRel()).toBe('noopener noreferrer');
    expect(externalRel('noopener')).toBe('noopener noreferrer');
    expect(externalRel('nofollow')).toBe('noopener noreferrer nofollow');
  });
});

describe('withExternalSource', () => {
  it('tags outbound http(s) links', () => {
    expect(withExternalSource('https://example.com/path', outbound)).toBe(
      'https://example.com/path?utm_source=gmzcodes&utm_medium=referral',
    );
    expect(withExternalSource('//cdn.example.com/a', outbound)).toBe(
      'https://cdn.example.com/a?utm_source=gmzcodes&utm_medium=referral',
    );
    expect(withExternalSource('https://example.com/?q=1', outbound)).toBe(
      'https://example.com/?q=1&utm_source=gmzcodes&utm_medium=referral',
    );
    expect(withExternalSource('https://example.com/page#section', outbound)).toBe(
      'https://example.com/page?utm_source=gmzcodes&utm_medium=referral#section',
    );
  });

  it('leaves non-http and same-site URLs alone', () => {
    expect(withExternalSource('mailto:hola@example.com', outbound)).toBe('mailto:hola@example.com');
    expect(withExternalSource('tel:+376000000', outbound)).toBe('tel:+376000000');
    expect(withExternalSource('https://gmzcodes.com/blog/', outbound)).toBe('https://gmzcodes.com/blog/');
    expect(withExternalSource('https://www.gmzcodes.com/', outbound)).toBe('https://www.gmzcodes.com/');
    expect(withExternalSource('https://example.com/?source=other', outbound)).toBe(
      'https://example.com/?source=other&utm_source=gmzcodes&utm_medium=referral',
    );
  });
});
