import { useState } from "react";
import type { Variant } from "./data/articleContext";
import { articleContext } from "./data/articleContext";
import { ArticleBody } from "./components/ArticleBody";
import { AskFuzzPanel } from "./components/AskFuzzPanel";
import { StickyActionBar } from "./components/StickyActionBar";
import { VariantSwitcher } from "./components/VariantSwitcher";
import { ToastProvider } from "./components/Toast";

function Breadcrumb() {
  return (
    <nav className="text-[13px] text-muted">
      <span>Discover</span>
      <span className="mx-1.5">/</span>
      <span>{articleContext.section}</span>
      <span className="mx-1.5">/</span>
      <span className="text-navy">{articleContext.headline}</span>
    </nav>
  );
}

function HeroImage() {
  return (
    <div className="flex aspect-video w-full items-center justify-center rounded-xl bg-navy">
      <span className="text-[13px] font-medium tracking-wide text-white/60">hero image</span>
    </div>
  );
}

function App() {
  const [variant, setVariant] = useState<Variant>("A");

  return (
    <ToastProvider>
      <div className="min-h-screen bg-white">
        <div className="mx-auto flex max-w-[1180px] flex-col gap-6 px-4 py-8 lg:flex-row lg:gap-8 lg:px-8">
          <div className="min-w-0 flex-1 lg:max-w-[720px]">
            <Breadcrumb />
            <h1 className="mt-3 font-heading text-[28px] font-bold leading-tight text-navy">
              {articleContext.headline}
            </h1>
            <div className="mt-5">
              <HeroImage />
            </div>
            <div className="mt-6">
              <ArticleBody variant={variant} />
            </div>

            {variant === "C" && <StickyActionBar variant={variant} />}
          </div>

          <div className="w-full shrink-0 lg:sticky lg:top-8 lg:h-[calc(100vh-4rem)] lg:w-[360px]">
            <AskFuzzPanel variant={variant} />
          </div>
        </div>

        <VariantSwitcher variant={variant} onChange={setVariant} />
      </div>
    </ToastProvider>
  );
}

export default App;
