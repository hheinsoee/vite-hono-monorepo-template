import type { Caller } from '@template/core';
import type { Container } from '../container.js';

export interface AppEnv {
  Variables: {
    container: Container;
    caller: Caller;
  };
}
