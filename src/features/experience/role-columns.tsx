import { useState } from "react";
import { formatMonth, type Role } from "@/content/profile";
import type { Profile } from "./profile";
import { RoleStack } from "./role-stack";

interface Props {
  profile: Profile;
  roles: Role[];
  active: number[];
  onHold: (role: number | null) => void;
}

/** Roles under the ridge. Wide screens give each one the width of the time until the next. */
export function RoleColumns({ profile, roles, active, onHold }: Props) {
  const [lit, setLit] = useState<string | null>(null);
  const columns = profile.roles
    .map((r, i) => `minmax(0, ${(profile.roles[i + 1]?.from ?? profile.span) - r.from}fr)`)
    .join(" ");

  return (
    <div className="shell">
      <ol className="roles" role="list" style={{ "--columns": columns } as React.CSSProperties}>
        {roles.map((role, i) => {
          const { id, current } = profile.roles[i];
          return (
            <li
              key={id}
              id={id}
              className="role"
              data-active={active.includes(i)}
              data-current={current}
              onPointerEnter={(e) => e.pointerType === "mouse" && onHold(i)}
              onPointerLeave={() => onHold(null)}
              onFocus={() => onHold(i)}
              onBlur={() => onHold(null)}
            >
              <span className="role-rule" aria-hidden />
              <div className="role-when">
                <p className="t-mono role-dates">
                  {formatMonth(role.start)} – <span className="role-end">{formatMonth(role.end)}</span>
                </p>
                <p className="t-small text-ink-muted">{role.location}</p>
              </div>
              <div className="role-what">
                <h3 id={`${id}-title`} className="role-company">
                  {role.company}
                </h3>
                <p className="t-small font-semibold text-accent-ink">{role.title}</p>
                <ul className="role-highlights" role="list">
                  {role.highlights.map((h) => (
                    <li key={h}>{h}</li>
                  ))}
                </ul>
                {role.stack.length > 0 && <RoleStack stack={role.stack} lit={lit} onLit={setLit} />}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
