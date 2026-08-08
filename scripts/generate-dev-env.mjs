import { generateKeyPairSync, randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

if (existsSync('.env')) {
  throw new Error('.env already exists; it was not overwritten');
}

const { privateKey, publicKey } = generateKeyPairSync('ed25519');
const replacements = {
  '<base64-pkcs8-ed25519-private-key>': privateKey
    .export({ format: 'der', type: 'pkcs8' })
    .toString('base64'),
  '<base64-spki-ed25519-public-key>': publicKey
    .export({ format: 'der', type: 'spki' })
    .toString('base64'),
  '<at-least-32-random-characters>': randomBytes(48).toString('base64url'),
};

let content = readFileSync('.env.example', 'utf8');
for (const [placeholder, value] of Object.entries(replacements)) {
  content = content.replace(placeholder, value);
}
writeFileSync('.env', content, { encoding: 'utf8', flag: 'wx', mode: 0o600 });
process.stdout.write('Created .env with new local-only Ed25519 keys and pepper.\n');
