import { useEffect, useMemo, useRef, useState } from "react";

// TODO: deprecated
export const useIsFormValid = () => {
  const formRef = useRef<HTMLFormElement>(null);
  const [isValid, setIsValid] = useState(() => false);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    const checkValid = () =>
      requestAnimationFrame(() => {
        if (form) setIsValid(form.checkValidity());
      });

    checkValid();
    form.addEventListener("input", checkValid);
    form.addEventListener("change", checkValid);

    return () => {
      form.removeEventListener("input", checkValid);
      form.removeEventListener("change", checkValid);
    };
  }, []);

  return useMemo(() => [formRef, isValid] as const, [isValid]);
};
