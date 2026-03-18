import Sidebar from './Sidebar';
import TopNavbar from './TopNavbar';

const DashboardLayout = ({ links, children }) => {
  return (
    <div className="min-h-screen bg-[#080c14] bg-aurora text-slate-100">
      {/* background glow */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div className="absolute top-0 left-1/4 w-[600px] h-[400px] rounded-full bg-cyan-500/5 blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[400px] rounded-full bg-violet-600/5 blur-[120px]" />
      </div>

      <div className="mx-auto max-w-[1400px] p-4 sm:p-6 grid gap-4 md:grid-cols-[240px_1fr] min-h-screen">
        {/* sidebar */}
        <div className="hidden md:block md:sticky md:top-6 h-fit">
          <Sidebar links={links} />
        </div>

        {/* main content */}
        <div className="flex flex-col gap-4 min-w-0">
          <TopNavbar />
          <section className="animate-fade-up">{children}</section>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
