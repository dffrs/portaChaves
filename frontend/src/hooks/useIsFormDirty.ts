import { useEffect, useMemo, useRef, useState } from "react";
import { deepEqual } from "../util";

// TODO: deprecated
export const useIsFormDirty = () => {
  const formRef = useRef<HTMLFormElement>(null);
  const [isDirty, setIsDirty] = useState(() => false);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    const defaults = Object.fromEntries(new FormData(form));

    const checkDirty = () => {
      const currentValues = Object.fromEntries(new FormData(form));
      setIsDirty(!deepEqual(currentValues, defaults));
    };

    form.addEventListener("input", checkDirty);
    form.addEventListener("change", checkDirty);
    return () => {
      form.removeEventListener("input", checkDirty);
      form.removeEventListener("change", checkDirty);
    };
  }, []);

  return useMemo(() => [formRef, isDirty] as const, [isDirty]);
};
