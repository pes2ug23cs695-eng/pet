import * as React from 'react';
import * as Toast from '@radix-ui/react-toast';
import { cn } from '../lib/utils';

type ToastItem = {
  id: string;
  title: string;
  description?: string;
};

type ToastContextValue = {
  push: (t: { title: string; description?: string }) => void;
};

const ToastContext = React.createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = React.useState<ToastItem[]>([]);

  const push = React.useCallback((t: { title: string; description?: string }) => {
    setItems((prev) => [{ id: `${Date.now()}_${Math.random()}`, ...t }, ...prev].slice(0, 3));
  }, []);

  return (
    <ToastContext.Provider value={{ push }}>
      <Toast.Provider swipeDirection="right" duration={3500}>
        {children}
        <Toast.Viewport className="fixed right-4 top-4 z-50 flex w-[360px] max-w-[90vw] flex-col gap-2 outline-none" />
        {items.map((t) => (
          <Toast.Root
            key={t.id}
            open
            onOpenChange={(open) => {
              if (!open) setItems((prev) => prev.filter((x) => x.id !== t.id));
            }}
            className={cn(
              'rounded-xl border border-white/10 bg-slate-900/90 p-4 shadow-lg backdrop-blur',
              'data-[state=open]:animate-in data-[state=closed]:animate-out'
            )}
          >
            <Toast.Title className="text-sm font-semibold text-white">{t.title}</Toast.Title>
            {t.description ? <Toast.Description className="mt-1 text-sm text-slate-200">{t.description}</Toast.Description> : null}
          </Toast.Root>
        ))}
      </Toast.Provider>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
