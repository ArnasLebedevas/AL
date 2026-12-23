import { Fragment, useEffect, useRef } from "react";
import type { ReviewStep } from "@/content/review";

interface Props {
  steps: ReviewStep[];
  step: number | null;
  onPick: (step: number) => void;
}

/**
 * The current note and the five steps. All notes stay in the document for
 * screen readers; the ones not being read wait behind their line masks.
 */
export function ReviewNotes({ steps, step, onPick }: Props) {
  const list = useRef<HTMLOListElement>(null);

  // Words move line by line, and only the browser knows where the lines break.
  useEffect(() => {
    const el = list.current;
    if (!el) return;
    const number = () => {
      for (const note of el.children) {
        const masks = [...note.querySelectorAll<HTMLElement>(".review-mask")];
        const tops = masks.map((mask) => mask.offsetTop);
        const rows = [...new Set(tops)];
        masks.forEach((mask, i) => mask.style.setProperty("--l", String(rows.indexOf(tops[i]))));
      }
    };
    const observer = new ResizeObserver(number);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const place = (i: number) => {
    if (step === null) return undefined;
    if (i === step) return "now";
    return i < step ? "past" : "next";
  };

  return (
    <div className="review-side">
      <ol ref={list} className="review-notes" role="list">
        {steps.map((s, i) => (
          <li key={s.id} className="review-note" data-place={place(i)}>
            <h3 className="t-h3">
              <Words text={s.title} />
            </h3>
            <p className="t-body text-ink-muted mt-(--s-2)">
              <Words text={s.note} />
            </p>
          </li>
        ))}
      </ol>
      <ol className="review-steps" role="list" aria-labelledby="engineering-title">
        {steps.map((s, i) => (
          <li key={s.id} style={{ "--i": i } as React.CSSProperties}>
            <button type="button" className="review-step t-small" aria-current={i === step ? "step" : undefined} onClick={() => onPick(i)}>
              <span>{s.title}</span>
            </button>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Words({ text }: { text: string }) {
  return text.split(" ").map((word, i) => (
    <Fragment key={i}>
      {i > 0 && " "}
      <span className="review-mask">
        <span className="review-word">{word}</span>
      </span>
    </Fragment>
  ));
}
