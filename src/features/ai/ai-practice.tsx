import { ai } from "@/content/profile";
import { ReviewedLine } from "./reviewed-line";

/** Filtered on the server, so an unconfirmed rule never reaches the HTML or the client bundle. */
const rules = ai.rules.filter((rule) => rule.confirmed !== false);

const list = new Intl.ListFormat("en-GB");

export function AiPractice() {
  return (
    <section
      id="ai"
      aria-labelledby="ai-title"
      className="ground ai"
      data-theme="dark"
      data-ground="dark"
    >
      <ReviewedLine count={rules.length} />
      <div className="shell relative">
        <div className="ai-head">
          <h2 id="ai-title" className="t-h2">
            {ai.title}
          </h2>
          <p className="t-body text-ink-muted max-w-[62ch]">{ai.body}</p>
        </div>
        {/* What the converging lines in the section above show. */}
        <p className="sr-only">
          {`Drafts from ${list.format(ai.tools)} all go through one gate, ${ai.gate.toLowerCase()}, before they are ${ai.result.toLowerCase()}.`}
        </p>
        <dl className="ai-rules">
          {rules.map((rule) => (
            <div key={rule.title} className="ai-rule">
              <dt className="ai-rule-title t-h3 font-display">{rule.title}</dt>
              <dd className="t-body text-ink-muted mt-(--s-2) measure">{rule.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
