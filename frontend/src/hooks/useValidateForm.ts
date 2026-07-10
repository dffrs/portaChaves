import { useRef, useState, useEffect, useMemo } from "react";
import { deepEqual } from "../util";

export const useValidateForm = () => {
  const formRef = useRef<HTMLFormElement>(null);

  const [isValid, setIsValid] = useState(() => false);
  const [isDirty, setIsDirty] = useState(() => false);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    const defaults = Object.fromEntries(new FormData(form));

    const check = () => {
      const checkDirty = () => {
        const currentValues = Object.fromEntries(new FormData(form));
        setIsDirty(!deepEqual(currentValues, defaults));
      };

      const checkValid = () =>
        requestAnimationFrame(() => {
          if (form) setIsValid(form.checkValidity());
        });

      checkDirty();
      checkValid();
    };

    form.addEventListener("input", check);
    form.addEventListener("change", check);

    return () => {
      form.removeEventListener("input", check);
      form.removeEventListener("change", check);
    };
  }, []);

  return useMemo(
    () => ({ formRef, isValid, isDirty }) as const,
    [isDirty, isValid],
  );
};
