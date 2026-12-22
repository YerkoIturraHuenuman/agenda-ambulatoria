const { generateKeyPairSync } = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const { privateKey, publicKey } = generateKeyPairSync('ed25519');
const oneLine = (key, type) => key.export({ type, format: 'pem' }).trim().replace(/\n/g, '\\n');

const targets = [
  { file: path.join(__dirname, '..', '.env'), name: 'JWT_PRIVATE_KEY', value: oneLine(privateKey, 'pkcs8') },
  { file: path.join(__dirname, '..', '..', 'scheduling-service', '.env'), name: 'JWT_PUBLIC_KEY', value: oneLine(publicKey, 'spki') },
  { file: path.join(__dirname, '..', '..', 'notifications-service', '.env'), name: 'JWT_PUBLIC_KEY', value: oneLine(publicKey, 'spki') },
];

for (const { file, name, value } of targets) {
  if (!fs.existsSync(file)) {
    console.error(`No existe ${file}. Corre primero "pnpm bootstrap" en ese repo.`);
    process.exit(1);
  }
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  const index = lines.findIndex((line) => line.startsWith(`${name}=`));
  if (index >= 0) lines[index] = `${name}=${value}`;
  else lines.push(`${name}=${value}`);
  fs.writeFileSync(file, lines.join('\n'));
  console.log(`${name} guardada en ${path.relative(process.cwd(), file)}`);
}
