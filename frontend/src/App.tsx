import { useState } from "react";
import type { AnalysisResult } from "./types";
import { Onboarding } from "./components/Onboarding";
import { Report } from "./components/Report";

export default function App() {
  const [report, setReport] = useState<{ result: AnalysisResult; isSample: boolean } | null>(null);

  function show(result: AnalysisResult, isSample: boolean) {
    setReport({ result, isSample });
    window.scrollTo(0, 0);
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b-2 border-ink">
        <div className="wrap flex min-h-[60px] items-center justify-between">
          <span className="text-xl font-extrabold tracking-tight">Data Twin</span>
          {report && <button className="link" onClick={() => setReport(null)}>Start over</button>}
        </div>
      </header>
      {report ? <Report {...report} /> : <Onboarding onComplete={show} />}
    </div>
  );
}
