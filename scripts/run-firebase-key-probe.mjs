import path from 'node:path';
import { probeFirebaseAuthKey } from './principia-firebase-key-probe.mjs';

const result = await probeFirebaseAuthKey({
  configPath: path.resolve('assets/js/app-part-03.js'),
  continueUri: 'https://principia-physics-olympiad-pro.pages.dev'
});

console.log(JSON.stringify(result, null, 2));
if (result.status === 'invalid-config' || result.status === 'invalid-key') {
  process.exitCode = 1;
}
