import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const convertUSDToINR = (usd) => {
  const exchangeRate = 83;
  return usd * exchangeRate;
};