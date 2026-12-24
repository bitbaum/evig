import { EXTERNAL_LINKS } from '@/config/org';

/**
 * The Linux systems evig installs; the first one is the default. Their texts
 * are `services.linuxOpenSource.distrosSection.distros.<id>`.
 *
 * `desk` says where the system keeps its programs, which is what one notices
 * first: a bar at the bottom, a dock on the left, a narrow bar on the edge, an
 * empty screen with an overview, or a line to say what you want.
 */
export const DISTROS = [
  { id: 'tlonix', name: 'Tlonix', website: EXTERNAL_LINKS.tlonix, desk: 'prompt' },
  { id: 'mint', name: 'Linux Mint', website: 'https://linuxmint.com', desk: 'bottom' },
  { id: 'ubuntu', name: 'Ubuntu', website: 'https://ubuntu.com', desk: 'dock' },
  { id: 'fedora', name: 'Fedora', website: 'https://fedoraproject.org', desk: 'overview' },
  { id: 'debian', name: 'Debian', website: 'https://www.debian.org', desk: 'overview' },
  { id: 'mx', name: 'MX Linux', website: 'https://mxlinux.org', desk: 'edge' },
] as const;

export type Distro = (typeof DISTROS)[number];
export type DistroId = Distro['id'];
