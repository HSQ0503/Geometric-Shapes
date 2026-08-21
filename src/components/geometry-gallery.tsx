"use client";

import dynamic from "next/dynamic";
import {
  Focus,
  Move3D,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import { useCallback, useEffect, useState, type CSSProperties } from "react";
import { shapes } from "@/lib/shape-data";

const ShapeStage = dynamic(() => import("@/components/shape-stage"), {
  ssr: false,
  loading: () => <StageLoading />,
});

type AccentStyle = CSSProperties & {
  "--accent": string;
};

function StageLoading() {
  return (
    <div className="stage-loading" aria-hidden="true">
      <div className="stage-loading__orbit" />
      <div className="stage-loading__orbit stage-loading__orbit--inner" />
      <span>Plotting surface</span>
    </div>
  );
}

function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(mediaQuery.matches);

    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);
    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  return reducedMotion;
}

export function GeometryGallery() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [viewRotation, setViewRotation] = useState(0);
  const [viewScale, setViewScale] = useState(1);
  const [viewResetKey, setViewResetKey] = useState(0);
  const reducedMotion = useReducedMotion();
  const activeShape = shapes[activeIndex];

  const resetView = useCallback(() => {
    setViewRotation(0);
    setViewScale(1);
    setViewResetKey((current) => current + 1);
  }, []);

  const showPrevious = useCallback(() => {
    resetView();
    setActiveIndex((currentIndex) => (currentIndex - 1 + shapes.length) % shapes.length);
  }, [resetView]);

  const showNext = useCallback(() => {
    resetView();
    setActiveIndex((currentIndex) => (currentIndex + 1) % shapes.length);
  }, [resetView]);

  const selectShape = useCallback(
    (index: number) => {
      resetView();
      setActiveIndex(index);
    },
    [resetView],
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") {
        showPrevious();
      }
      if (event.key === "ArrowRight") {
        showNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showNext, showPrevious]);

  const accentStyle: AccentStyle = { "--accent": activeShape.accent };
  return (
    <div className="atlas-shell" style={accentStyle}>
      <a className="skip-link" href="#shape-information">
        Skip to shape information
      </a>

      <div className="atlas-grid" id="explorer">
        <header className="atlas-header">
          <div className="brand-lockup" aria-label="Impossible Forms">
            <span className="brand-mark" aria-hidden="true">IF</span>
            <span className="brand-name">
              Impossible <b>Forms</b>
            </span>
          </div>

          <p className="header-caption hidden md:block">
            Field notes on mathematically awkward objects · drawn live in code
          </p>

          <div className="header-actions">
            <span className="specimen-count" aria-hidden="true">
              {activeShape.index} <i>/</i> 05
            </span>
            <button
              className="icon-button"
              type="button"
              onClick={() => setPaused((current) => !current)}
              aria-label={paused ? "Resume automatic rotation" : "Pause automatic rotation"}
              aria-pressed={paused}
            >
              {paused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          </div>
        </header>

        <nav className="shape-index-nav" aria-label="Choose a geometric shape">
          <p className="shape-index-nav__label">
            Specimen drawer <span>05 objects</span>
          </p>
          <div className="shape-index-nav__scroll">
            {shapes.map((shape, index) => {
              const isActive = index === activeIndex;

              return (
                <button
                  key={shape.id}
                  className={isActive ? "shape-tab shape-tab--active" : "shape-tab"}
                  type="button"
                  onClick={() => selectShape(index)}
                  aria-pressed={isActive}
                >
                  <span className="shape-tab__index">{shape.index}</span>
                  <span className="shape-tab__name">{shape.shortName}</span>
                  <span className="shape-tab__line" aria-hidden="true" />
                </button>
              );
            })}
          </div>
        </nav>

        <section className="stage-area" aria-label={`Interactive model of ${activeShape.name}`}>
          <div className="stage-frame">
            <div className="stage-grid" aria-hidden="true" />
            <div className="stage-reticle" aria-hidden="true">
              <span className="stage-reticle__middle" />
              <span className="stage-reticle__inner" />
            </div>
            <div className="stage-axis stage-axis--horizontal" aria-hidden="true" />
            <div className="stage-axis stage-axis--vertical" aria-hidden="true" />

            <div className="stage-canvas cursor-grab active:cursor-grabbing" aria-hidden="true">
              <ShapeStage
                shapeId={activeShape.id}
                color={activeShape.accent}
                autoRotate={!paused}
                reducedMotion={reducedMotion}
                viewRotation={viewRotation}
                viewScale={viewScale}
                viewResetKey={viewResetKey}
              />
            </div>

            <span className="stage-index" aria-hidden="true">
              Fig. {activeShape.index}
            </span>
            <div className="stage-meta stage-meta--top">
              <span>Geometry monitor</span>
              <span>Mesh / realtime</span>
            </div>
            <div className="stage-meta stage-meta--bottom">
              <span className="stage-instruction">
                <Move3D size={14} aria-hidden="true" /> Drag to inspect · Scroll to zoom
              </span>
            </div>

            <div className="stage-controls" role="group" aria-label="Model view controls">
              <button
                type="button"
                onClick={() => setViewRotation((current) => current - Math.PI / 8)}
                aria-label="Rotate model left"
                title="Rotate left"
              >
                <RotateCcw size={16} />
              </button>
              <button
                type="button"
                onClick={() => setViewRotation((current) => current + Math.PI / 8)}
                aria-label="Rotate model right"
                title="Rotate right"
              >
                <RotateCw size={16} />
              </button>
              <button
                type="button"
                onClick={() => setViewScale((current) => Math.max(0.76, current - 0.12))}
                aria-label="Zoom model out"
                title="Zoom out"
                disabled={viewScale <= 0.76}
              >
                <ZoomOut size={16} />
              </button>
              <button type="button" onClick={resetView} aria-label="Reset model view" title="Reset view">
                <Focus size={16} />
              </button>
              <button
                type="button"
                onClick={() => setViewScale((current) => Math.min(1.36, current + 0.12))}
                aria-label="Zoom model in"
                title="Zoom in"
                disabled={viewScale >= 1.36}
              >
                <ZoomIn size={16} />
              </button>
            </div>
          </div>
        </section>

        <section className="info-panel" id="shape-information" aria-live="polite">
          <div className="info-panel__inner" key={activeShape.id}>
            <p className="classification">
              <span aria-hidden="true" />
              Specimen {activeShape.index} · {activeShape.classification}
            </p>

            <h1>{activeShape.name}</h1>
            <p className="shape-thesis">{activeShape.thesis}</p>
            <p className="shape-description">{activeShape.description}</p>

            <dl className="measure-grid">
              {activeShape.measures.map((measure) => (
                <div key={measure.label}>
                  <dt>{measure.label}</dt>
                  <dd>{measure.value}</dd>
                </div>
              ))}
            </dl>

            <section className="math-notebook" aria-labelledby="math-heading">
              <div className="math-notebook__heading">
                <h2 id="math-heading">How the mesh is built</h2>
                <span>Working notes</span>
              </div>

              <p className="math-idea">{activeShape.math.idea}</p>

              <dl className="parameter-list">
                {activeShape.math.parameters.map((parameter) => (
                  <div key={parameter.symbol}>
                    <dt>{parameter.symbol}</dt>
                    <dd>
                      {parameter.meaning}
                      <span>{parameter.range}</span>
                    </dd>
                  </div>
                ))}
              </dl>

              <ol className="construction-steps">
                {activeShape.math.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>

              <div className="formula-block">
                <span>Equation used</span>
                <code>{activeShape.formula}</code>
              </div>
            </section>

            <aside className="observation-log" aria-label="Margin notes">
              <p>Margin notes</p>
              <ol>
                {activeShape.facts.map((fact, factIndex) => (
                  <li key={fact}>
                    <span>{String(factIndex + 1).padStart(2, "0")}</span>
                    {fact}
                  </li>
                ))}
              </ol>
            </aside>
          </div>
        </section>
      </div>
    </div>
  );
}
