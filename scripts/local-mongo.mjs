import path from 'node:path';
import { mkdir } from 'node:fs/promises';
import { MongoMemoryServer, MongoBinary } from 'mongodb-memory-server-core';
import { root } from '../server/content.mjs';

export const binary = {version:'7.0.24', downloadDir:path.join(root,'.local','mongodb-bin')};
export async function localDatabase({persistent = false} = {}) {
  const instance = {storageEngine:'wiredTiger', ip:'127.0.0.1'};
  if (persistent) {
    instance.dbPath = path.join(root,'.local','demo-db');
    await mkdir(instance.dbPath,{recursive:true});
    instance.port = 27029;
    instance.portGeneration = false;
  }
  return MongoMemoryServer.create({binary, instance});
}
if (process.argv.includes('--download')) {
  await mkdir(binary.downloadDir,{recursive:true});
  await MongoBinary.getPath(binary);
  console.log('Local MongoDB binary ready.');
}
