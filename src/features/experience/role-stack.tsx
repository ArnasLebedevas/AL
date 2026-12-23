import { stackLayers } from "@/content/profile";

interface Props {
  stack: string[];
  /** The technology under the pointer, in any role. */
  lit: string | null;
  onLit: (tech: string | null) => void;
}

/**
 * A role's technologies as a drill core: one segment per layer of the ground,
 * surface to bedrock, the same layers as in Skills. Pointing at one lights it
 * up in every role that used it.
 */
export function RoleStack({ stack, lit, onLit }: Props) {
  return (
    <dl className="stack t-small" aria-label="Technologies">
      {stackLayers(stack).map((layer) => (
        <div key={layer.id} className="stack-layer" data-layer={layer.id}>
          <dt>{layer.name}</dt>
          <dd>
            <ul role="list">
              {layer.items.map((tech) => (
                <li
                  key={tech}
                  className="stack-tech"
                  data-lit={tech === lit}
                  onPointerEnter={(e) => e.pointerType === "mouse" && onLit(tech)}
                  onPointerLeave={() => onLit(null)}
                >
                  {tech}
                </li>
              ))}
            </ul>
          </dd>
        </div>
      ))}
    </dl>
  );
}
