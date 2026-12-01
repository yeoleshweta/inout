import { AppHeader } from "@/components/app/AppHeader";

export default function HomesLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <AppHeader />
      {children}
    </>
  );
}