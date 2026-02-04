import { HeroHeader } from '../../../components/marketing/header';

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <HeroHeader />
      <div className="pt-12">
        {children}
      </div>
    </>
  );
}
