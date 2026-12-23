"use client";

import { useRef, useState } from "react";
import type { Role } from "@/content/profile";
import { runningIn, type Profile } from "./profile";
import { Ridge } from "./ridge";
import { RoleColumns } from "./role-columns";
import { useCareerMotion } from "./use-career-motion";

interface Props {
  profile: Profile;
  /** Oldest first, in the same order as `profile.roles`. */
  roles: Role[];
  children: React.ReactNode;
}

/** The ridge above ground and the roles below it, and which of them light up together. */
export function CareerStage({ profile, roles, children }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const [month, setMonth] = useState<number | null>(null);
  const [held, setHeld] = useState<number | null>(null);
  const active = month !== null ? runningIn(profile, month) : held !== null ? [held] : [];

  useCareerMotion(root, profile);

  return (
    <div ref={root} className="career">
      <div className="career-sky" data-ground="paper">
        <div className="shell career-head">{children}</div>
        <Ridge profile={profile} active={active} month={month} onMonth={setMonth} onHold={setHeld} />
      </div>
      <div className="career-ground ground" data-theme="dark" data-ground="dark">
        <RoleColumns profile={profile} roles={roles} active={active} onHold={setHeld} />
      </div>
    </div>
  );
}
