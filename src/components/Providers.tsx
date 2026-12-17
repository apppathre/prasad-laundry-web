"use client";

import { AuthProvider } from "@/context/AuthContext";
import { BrandingProvider } from "@/context/BrandingContext";
import { CartProvider } from "@/context/CartContext";
import { ThemeProvider } from "@/context/ThemeContext";
import AppUpdateGate from "@/components/AppUpdateGate";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <BrandingProvider>
        <AuthProvider>
          <CartProvider>
            {children}
            <AppUpdateGate />
          </CartProvider>
        </AuthProvider>
      </BrandingProvider>
    </ThemeProvider>
  );
}
