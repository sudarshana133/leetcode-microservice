import { Injectable } from '@nestjs/common';
import { AsyncLocalStorage } from 'node:async_hooks';

type Store = {
  requestId?: string;
  userId?: string;
};

@Injectable()
export class AsyncContextService {
  private readonly als = new AsyncLocalStorage<Store>();

  run<T>(store: Store, callback: () => T): T {
    return this.als.run(store, callback);
  }

  getStore() {
    return this.als.getStore();
  }

  get<T extends keyof Store>(key: T): Store[T] | undefined {
    return this.als.getStore()?.[key];
  }

  set<T extends keyof Store>(key: T, value: Store[T]) {
    const store = this.als.getStore();

    if (store) {
      store[key] = value;
    }
  }
}
