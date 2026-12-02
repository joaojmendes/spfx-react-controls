/**
 * Minimal lodash utility functions
 * Replacing @microsoft/sp-lodash-subset dependency
 */

/**
 * Creates a debounced function that delays invoking func until after wait milliseconds
 * have elapsed since the last time the debounced function was invoked
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number = 0
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function(this: any, ...args: Parameters<T>) {
    if (timeout) {
      clearTimeout(timeout);
    }

    timeout = setTimeout(() => {
      func.apply(this, args);
    }, wait);
  };
}

/**
 * Creates a throttled function that only invokes func at most once per every wait milliseconds
 */
export function throttle<T extends (...args: any[]) => any>(
  func: T,
  wait: number = 0
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  let previous = 0;

  return function(this: any, ...args: Parameters<T>) {
    const now = Date.now();

    if (!previous) {
      previous = now;
    }

    const remaining = wait - (now - previous);

    if (remaining <= 0 || remaining > wait) {
      if (timeout) {
        clearTimeout(timeout);
        timeout = null;
      }
      previous = now;
      func.apply(this, args);
    } else if (!timeout) {
      timeout = setTimeout(() => {
        previous = Date.now();
        timeout = null;
        func.apply(this, args);
      }, remaining);
    }
  };
}

/**
 * Creates a deep clone of value
 */
export function cloneDeep<T>(value: T): T {
  if (value === null || typeof value !== 'object') {
    return value;
  }

  if (value instanceof Date) {
    return new Date(value.getTime()) as any;
  }

  if (value instanceof Array) {
    return value.map(item => cloneDeep(item)) as any;
  }

  if (value instanceof Object) {
    const clonedObj: any = {};
    for (const key in value) {
      if (Object.prototype.hasOwnProperty.call(value, key)) {
        clonedObj[key] = cloneDeep(value[key]);
      }
    }
    return clonedObj;
  }

  return value;
}

/**
 * Checks if value is empty
 */
export function isEmpty(value: any): boolean {
  if (value == null) {
    return true;
  }

  if (typeof value === 'string' || Array.isArray(value)) {
    return value.length === 0;
  }

  if (typeof value === 'object') {
    return Object.keys(value).length === 0;
  }

  return false;
}

/**
 * Gets the value at path of object
 */
export function get<T = any>(
  object: any,
  path: string | string[],
  defaultValue?: T
): T {
  const keys = Array.isArray(path) ? path : path.split('.');
  let result = object;

  for (const key of keys) {
    if (result == null) {
      return defaultValue as T;
    }
    result = result[key];
  }

  return result === undefined ? (defaultValue as T) : result;
}

/**
 * Sets the value at path of object
 */
export function set(object: any, path: string | string[], value: any): any {
  const keys = Array.isArray(path) ? path : path.split('.');
  const lastKey = keys.pop();

  if (!lastKey) {
    return object;
  }

  let current = object;

  for (const key of keys) {
    if (!(key in current) || typeof current[key] !== 'object') {
      current[key] = {};
    }
    current = current[key];
  }

  current[lastKey] = value;
  return object;
}

/**
 * Creates an array of unique values
 */
export function uniq<T>(array: T[]): T[] {
  return Array.from(new Set(array));
}

/**
 * Creates an array of unique values based on iteratee
 */
export function uniqBy<T>(array: T[], iteratee: (item: T) => any): T[] {
  const seen = new Set();
  return array.filter(item => {
    const key = iteratee(item);
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
}

/**
 * Creates an object composed of keys generated from the results of running
 * each element of collection through iteratee
 */
export function groupBy<T>(
  array: T[],
  iteratee: (item: T) => string | number
): Record<string, T[]> {
  return array.reduce((result, item) => {
    const key = String(iteratee(item));
    if (!result[key]) {
      result[key] = [];
    }
    result[key].push(item);
    return result;
  }, {} as Record<string, T[]>);
}

/**
 * Creates an array of values by running each element in collection through iteratee
 */
export function map<T, U>(
  array: T[],
  iteratee: (item: T, index: number) => U
): U[] {
  return array.map(iteratee);
}

/**
 * Iterates over elements of collection, returning an array of all elements predicate returns truthy for
 */
export function filter<T>(
  array: T[],
  predicate: (item: T, index: number) => boolean
): T[] {
  return array.filter(predicate);
}

/**
 * Checks if predicate returns truthy for any element of collection
 */
export function some<T>(
  array: T[],
  predicate: (item: T) => boolean
): boolean {
  return array.some(predicate);
}

/**
 * Checks if predicate returns truthy for all elements of collection
 */
export function every<T>(
  array: T[],
  predicate: (item: T) => boolean
): boolean {
  return array.every(predicate);
}
