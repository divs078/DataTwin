import { useRef, useState } from "react";
import type { DragEvent, ReactNode } from "react";
import { analyzeFiles, analyzeSynthetic, API_HOST, API_IS_LOCAL, CAN_UPLOAD } from "../api";
import demoData from "../demoData";
import type { AnalysisResult } from "../types";
import { TwinChart } from "./TwinChart";

const SETUP_URL = "https://github.com/divs078/DataTwin#running-locally";

type Step = "welcome" | "google" | "tiktok" | "upload";

interface OnboardingProps {
  onComplete: (result: AnalysisResult, isSample: boolean) => void;
}

const PRIVACY_NOTE = API_IS_LOCAL
  ? "Your files are analyzed by the Data Twin server on this computer."
  : `Your files are sent to ${API_HOST} to be analyzed.`;

function Welcome({ onStart, onSample }: { onStart: () => void; onSample: () => void }) {
  return (
    <main className="flex-1 bg-blush">
      <div className="wrap grid items-center gap-12 py-12 lg:grid-cols-[5fr_6fr] lg:gap-16 lg:py-20">
        <div>
          <h1 className="text-5xl leading-none sm:text-6xl">See who the algorithm thinks you are.</h1>
          <p className="mt-6 max-w-[46ch] text-lg">
            Data Twin reads your own Google and TikTok exports and builds the profile a
            recommendation engine could make of you.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            {CAN_UPLOAD ? (
              <>
                <button className="btn" onClick={onStart}>Use my data</button>
                <button className="link" onClick={onSample}>See a sample report</button>
              </>
            ) : (
              <>
                <button className="btn" onClick={onSample}>See a sample report</button>
                <a className="link" href={SETUP_URL}>Run it on your computer</a>
              </>
            )}
          </div>
          {!CAN_UPLOAD && (
            <p className="mt-4 max-w-[46ch]"><strong>This site is a demo for now.</strong> It shows a report made from sample data, and you can’t upload your own files here yet.</p>
          )}
        </div>
        <figure className="bg-white p-5 sm:p-8">
          <TwinChart google={demoData.google} tiktok={demoData.tiktok} />
          <figcaption className="mt-5 text-sm text-muted">Sample data: one person, two platforms.</figcaption>
        </figure>
      </div>
    </main>
  );
}

interface GuideProps {
  title: string;
  wait: string;
  steps: ReactNode[];
  onNext: () => void;
  onBack: () => void;
}

function Guide({ title, wait, steps, onNext, onBack }: GuideProps) {
  return (
    <main className="wrap grid flex-1 content-start gap-8 py-12 lg:grid-cols-[2fr_3fr] lg:gap-16 lg:py-20">
      <div>
        <h1 className="text-4xl leading-tight sm:text-5xl">{title}</h1>
        <p className="mt-4 max-w-[44ch] text-muted">{wait}</p>
      </div>
      <div>
        <ol className="list-decimal border-t-2 border-ink pl-6 marker:font-bold">
          {steps.map((s, i) => (
            <li key={i} className="border-b border-rule py-4 pl-2 text-lg">{s}</li>
          ))}
        </ol>
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
          <button className="btn" onClick={onNext}>Continue</button>
          <button className="link" onClick={onBack}>Back</button>
        </div>
      </div>
    </main>
  );
}

interface FileFieldProps {
  label: string;
  hint: string;
  file: File | null;
  onChange: (f: File | null) => void;
  tone: string;
}

function FileField({ label, hint, file, onChange, tone }: FileFieldProps) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function drop(e: DragEvent) {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) onChange(f);
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => input.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={drop}
        className={`flex min-h-[190px] w-full flex-col justify-between border-2 p-5 text-left
          ${file ? `${tone} border-transparent text-white` : dragging ? "border-ink bg-blush" : "border-ink hover:bg-blush"}`}
      >
        <span className="text-2xl font-extrabold">{label}</span>
        <span className="w-full break-words">
          {file ? file.name : <>Drop <strong>{hint}</strong> here, or click to choose it</>}
        </span>
      </button>
      <input
        ref={input}
        type="file"
        accept=".json"
        className="hidden"
        aria-label={`${label} file`}
        onChange={(e) => { onChange(e.target.files?.[0] ?? null); e.target.value = ""; }}
      />
      {file && <button className="link" onClick={() => onChange(null)}>Remove</button>}
    </div>
  );
}

export function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState<Step>("welcome");
  const [googleFile, setGoogleFile] = useState<File | null>(null);
  const [tiktokFile, setTiktokFile] = useState<File | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function goTo(next: Step) {
    setStep(next);
    window.scrollTo(0, 0);
  }

  async function analyze(sample: boolean) {
    setAnalyzing(true);
    setError(null);
    try {
      const data = sample
        ? await analyzeSynthetic()
        : await analyzeFiles(googleFile ?? undefined, tiktokFile ?? undefined);
      onComplete(data, sample);
    } catch (e) {
      setError(
        e instanceof TypeError
          ? `Couldn’t reach the analysis server at ${API_HOST}. Check that it’s running, then try again.`
          : e instanceof Error ? e.message : "The analysis failed. Try again."
      );
      setAnalyzing(false);
    }
  }

  if (step === "welcome") {
    return <Welcome onStart={() => goTo("google")} onSample={() => analyze(true)} />;
  }

  if (step === "google") {
    return (
      <Guide
        title="Get your Google data"
        wait="About five minutes. Google emails you a download link when the export is ready. Only using TikTok? Continue."
        onNext={() => goTo("tiktok")}
        onBack={() => goTo("welcome")}
        steps={[
          <>Go to <a className="font-bold text-google underline" href="https://takeout.google.com" target="_blank" rel="noreferrer">takeout.google.com</a></>,
          <>Click <strong>Deselect all</strong>, then check <strong>YouTube and YouTube Music</strong></>,
          <>Under YouTube, make sure <strong>history</strong> is included</>,
          <>Choose <strong>Export once</strong> and <strong>JSON</strong> format, then create the export</>,
          <>Unzip the download and find <strong>watch-history.json</strong></>,
        ]}
      />
    );
  }

  if (step === "tiktok") {
    return (
      <Guide
        title="Get your TikTok data"
        wait="TikTok can take up to 24 hours. You can continue with just your Google file for now."
        onNext={() => goTo("upload")}
        onBack={() => goTo("google")}
        steps={[
          <>In TikTok, open your <strong>Profile</strong> and tap the menu at the top right</>,
          <>Go to <strong>Settings and privacy</strong>, then <strong>Privacy</strong></>,
          <>Tap <strong>Download your data</strong></>,
          <>Select <strong>JSON</strong> format and request the data</>,
          <>When it’s ready, download it and find <strong>user_data.json</strong></>,
        ]}
      />
    );
  }

  return (
    <main className="wrap flex-1 py-12 lg:py-20">
      <h1 className="text-4xl leading-tight sm:text-5xl">Add your files</h1>
      <p className="mt-4 text-muted">One is enough. Both lets you compare them. {PRIVACY_NOTE}</p>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <FileField label="Google" hint="watch-history.json" file={googleFile} onChange={setGoogleFile} tone="bg-google" />
        <FileField label="TikTok" hint="user_data.json" file={tiktokFile} onChange={setTiktokFile} tone="bg-tiktok" />
      </div>
      {error && <p role="alert" className="mt-5 font-semibold text-tiktok">{error}</p>}
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
        <button className="btn" disabled={analyzing || (!googleFile && !tiktokFile)} onClick={() => analyze(false)}>
          {analyzing ? "Analyzing…" : "Analyze my data"}
        </button>
        {!analyzing && (
          <>
            <button className="link" onClick={() => analyze(true)}>Use sample data</button>
            <button className="link" onClick={() => goTo("tiktok")}>Back</button>
          </>
        )}
      </div>
      {analyzing && (
        <p role="status" className="mt-4 text-muted">
          The first run downloads a 1.5 GB language model, so it can take a while.
        </p>
      )}
    </main>
  );
}
