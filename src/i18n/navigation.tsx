import { createNavigation } from 'next-intl/navigation';
import NextLink from 'next/link';
import type { ComponentProps } from 'react';
import { routing } from './routing';
import { isUnlocalised } from './unlocalised';

const navigation = createNavigation(routing);

export const { redirect, permanentRedirect, usePathname, useRouter, getPathname } = navigation;

/**
 * The one link of the site. Keeps the visitor's language, and leaves addresses
 * that have none (sign-in, dashboard, admin) alone. Use it instead of
 * `next/link`, which would send a French visitor to the German page.
 */
export function Link(props: ComponentProps<typeof navigation.Link>) {
  if (typeof props.href === 'string' && isUnlocalised(props.href)) {
    const { locale: _locale, href, ...rest } = props;
    return <NextLink href={href} {...rest} />;
  }
  return <navigation.Link {...props} />;
}
