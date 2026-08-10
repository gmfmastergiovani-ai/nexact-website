import { Inject, Injectable } from '@nestjs/common';
import { argon2id, hash, verify, type HashOptions } from 'argon2';
import { RUNTIME_CONFIG, type RuntimeConfig } from '../config/runtime-config';

const options: HashOptions = {
  type: argon2id,
  memoryCost: 65_536,
  timeCost: 3,
  parallelism: 1,
};

@Injectable()
export class PasswordService {
  private readonly dummyHash: Promise<string>;

  constructor(@Inject(RUNTIME_CONFIG) private readonly config: RuntimeConfig) {
    this.dummyHash = hash(
      `nexact-dummy-password-${config.PASSWORD_PEPPER}`,
      options,
    );
  }

  hash(password: string): Promise<string> {
    return hash(password + this.config.PASSWORD_PEPPER, options);
  }

  verify(hashValue: string, password: string): Promise<boolean> {
    return verify(hashValue, password + this.config.PASSWORD_PEPPER, options);
  }

  async verifyForLogin(
    hashValue: string | undefined,
    password: string,
  ): Promise<boolean> {
    const digest = hashValue ?? (await this.dummyHash);
    const valid = await this.verify(digest, password);
    return hashValue !== undefined && valid;
  }
}
