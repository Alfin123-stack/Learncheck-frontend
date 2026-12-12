import { useMemo } from "react";
import { useLocation } from "react-router-dom";
import { parseLmsParams } from "../utils/lms";

export default function useLmsParams() {
  const { search } = useLocation();
  return useMemo(() => parseLmsParams(search), [search]);
}
