import BackBtn from "@/components/BackBtn";
import BugReport from "@/components/BugReport";

export default function BugReportPage() {
  return (
    <div className="min-h-screen bg-background">
      <div className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="flex items-center justify-between p-4">
          <BackBtn />
          <h1 className="text-lg font-bold">Report a bug</h1>
          <div className="w-10" />
        </div>
      </div>
      <div className="px-4 pb-16">
        <BugReport />
      </div>
    </div>
  );
}
