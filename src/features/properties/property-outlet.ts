import { useOutletContext } from "react-router";
import type { MemberRole, PropertyRow } from "@shared/database.types.ts";

export type PropertyOutletContext = {
  property: PropertyRow;
  role: MemberRole | null;
  canEdit: boolean;
};

export function usePropertyOutlet(): PropertyOutletContext {
  return useOutletContext<PropertyOutletContext>();
}
