import path from 'node:path';
import { FileProfileRepository } from './repositories/FileProfileRepository';

export function createProfileRepository() {
  return new FileProfileRepository(path.join(process.cwd(), 'data', 'profile.json'));
}
