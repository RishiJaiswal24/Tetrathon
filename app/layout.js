import "./globals.css";
import { ThemeProvider } from "@/components/theme-provider";
import { FloatingChatbot } from "@/components/chat/FloatingChatbot";
import { AuthSessionProvider } from "@/components/auth/AuthSessionProvider";

export const metadata = {
  title: "Inivest | AI Financial Assistant",
  description:
    "Educational fintech prototype: AI-powered credit likelihood scoring and micro-investment advisory using synthetic data.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen font-sans antialiased">
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem
          disableTransitionOnChange
        >
          <AuthSessionProvider>
            {children}
            <FloatingChatbot />
          </AuthSessionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
