interface AppShellProps {
  children: React.ReactNode;
  className?: string;
}

export default function AppShell({ children, className }: AppShellProps) {
  return (
    <main
      className={`min-h-screen px-5 pb-24 pt-6 max-w-md mx-auto ${className || ''}`}
    >
      {children}
    </main>
  );
}
