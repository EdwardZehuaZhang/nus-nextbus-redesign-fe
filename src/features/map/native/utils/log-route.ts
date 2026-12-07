import { DEBUG_ROUTES } from '../constants';

export const logRoute = (message: string, data?: any) => {
  if (DEBUG_ROUTES) {
    console.log(`[BUS_ROUTE] ${message}`, data || '');
  }
};
