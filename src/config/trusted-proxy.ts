import { isIP } from 'node:net';
/** Trust only known proxy addresses/networks. Empty configuration trusts no forwarded headers. */
export function trustedProxy(value = ''): false | string[] {
  const entries = value.split(',').map(x => x.trim()).filter(Boolean);
  for (const entry of entries) {
    const [address, prefix, extra] = entry.split('/');
    const version = isIP(address ?? '');
    if (!version || extra !== undefined || (prefix !== undefined &&
      (!/^\d+$/.test(prefix) || Number(prefix) < 1 || Number(prefix) > (version === 4 ? 32 : 128)))) {
      throw new Error('TRUSTED_PROXY_CIDRS must contain explicit IPs/CIDRs; wildcard trust is forbidden');
    }
  }
  return entries.length ? entries : false;
}
