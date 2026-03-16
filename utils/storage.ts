export const storage = {
  get: <T>(key: string): T | null => {
    if (typeof window === 'undefined') return null;
    const item = localStorage.getItem(key);
    return item ? JSON.parse(item) : null;
  },
  set: (key: string, value: any): void => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(key, JSON.stringify(value));
  },
  remove: (key: string): void => {
    if (typeof window === 'undefined') return;
    localStorage.removeItem(key);
  },
  clear: (): void => {
    if (typeof window === 'undefined') return;
    localStorage.clear();
  },
};

export const AUTH_KEY = 'ecostocks_auth';
export const CART_KEY = 'ecostocks_cart';
export const ADDRESSES_KEY = 'ecostocks_addresses';
export const RESELLER_KEY = 'ecostocks_reseller_info';
