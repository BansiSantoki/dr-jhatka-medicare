import {
  RazorpayCheckoutParams,
  RazorpayCheckoutResult,
  useRazorpayContext,
} from '../context/RazorpayContext';

export type { RazorpayCheckoutParams, RazorpayCheckoutResult };

export function useRazorpayCheckout() {
  return useRazorpayContext();
}
