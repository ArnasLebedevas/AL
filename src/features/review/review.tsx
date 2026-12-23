import { ai, headings } from "@/content/profile";
import { reviewPicture } from "@/content/review";
import { SectionHeading } from "@/shared/layout/section-heading";
import { ReviewScene } from "./review-scene";

/** The signature section: four tools leave a crooked house on a hill, and the scroll puts it right. */
export function Review() {
  return (
    <section
      id="engineering"
      aria-labelledby="engineering-title"
      className="ground relative overflow-x-clip"
      data-theme="dark"
      data-ground="dark"
    >
      <ReviewScene tools={ai.tools} picture={reviewPicture}>
        <SectionHeading id="engineering" {...headings.engineering} />
      </ReviewScene>
    </section>
  );
}
