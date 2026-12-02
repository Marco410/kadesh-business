import type { ReactNode } from "react";
import Logo from "kadesh/components/shared/Logo";
import AuthPageVisual from "./AuthPageVisual";

/**
 * Frame of the password pages (/auth/recuperar, /auth/restablecer): the same visual and card as
 * /auth/login (blurred behind the form on mobile, left half on desktop), with the logo on top.
 */
export default function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex bg-[#f5f5f5] dark:bg-[#0a0a0a] relative">
      <div className="lg:hidden fixed inset-0 w-full h-full z-0">
        <AuthPageVisual />
        <div className="absolute inset-0 bg-black/50" aria-hidden />
      </div>

      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden min-h-screen">
        <AuthPageVisual />
      </div>

      <div className="w-full lg:w-1/2 flex flex-col items-center justify-center p-6 sm:p-8 lg:p-12 relative z-10 bg-gradient-to-b from-orange-300 to-orange-50/70 dark:bg-transparent">
        <div className="w-full max-w-md">
          <div className="flex justify-center mb-10">
            <Logo size={72} />
          </div>
          <div className="bg-white dark:bg-[#1e1e1e] rounded-2xl shadow-lg dark:shadow-2xl p-6 sm:p-8 border border-[#e0e0e0] dark:border-[#3a3a3a]">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Styles shared by the auth forms, so the three pages read the same. */
export const AUTH_INPUT_CLASS =
  "w-full px-4 py-3 rounded-xl border border-[#e0e0e0] dark:border-[#3a3a3a] bg-white dark:bg-[#121212] text-[#212121] dark:text-[#ffffff] placeholder:text-[#616161] dark:placeholder:text-[#b0b0b0] focus:outline-none focus:ring-2 focus:ring-orange-500 dark:focus:ring-orange-400 focus:border-transparent transition-all";
export const AUTH_LABEL_CLASS = "block text-sm font-medium text-[#212121] dark:text-[#ffffff]";
export const AUTH_BUTTON_CLASS =
  "w-full bg-orange-500 hover:bg-orange-600 dark:bg-orange-500 dark:hover:bg-orange-600 text-white font-semibold text-base h-12 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed disabled:hover:bg-orange-500 dark:disabled:hover:bg-orange-500";
export const AUTH_ERROR_CLASS =
  "p-4 rounded-xl bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-sm font-medium";
export const AUTH_SUCCESS_CLASS =
  "p-4 rounded-xl bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-300 text-sm font-medium";
export const AUTH_LINK_CLASS =
  "font-semibold text-orange-600 hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300 underline-offset-2 hover:underline rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-orange-500";
