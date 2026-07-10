import { Minus, Plus } from "lucide-react";
import {
  InputHTMLAttributes,
  forwardRef,
  useState,
  useRef,
  useImperativeHandle,
  useCallback,
  useEffect,
} from "react";
import { Button } from "./button";

const calculateValueWithBoundaries = (
  value: number,
  min: number,
  max: number,
): number => {
  if (value < min) return min;
  if (value > max) return max;

  return value;
};

type Props = {
  defaultValue?: number;
  min?: number;
  max?: number;
} & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "defaultValue" | "min" | "max" | "placeholder" | "defaultChecked"
>;

export const KeyQuantityField = forwardRef<HTMLInputElement, Props>(
  (
    { max = Infinity, min = -Infinity, step = 1, defaultValue = 0, ...rest },
    ref,
  ) => {
    const [quantity, setQuantity] = useState(() =>
      calculateValueWithBoundaries(defaultValue, min, max),
    );

    const inputRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => inputRef.current as HTMLInputElement);

    const onSyncNative = useCallback((newQty: number) => {
      const input = inputRef.current;

      if (!input) return;

      input.value = String(newQty);

      input.dispatchEvent(new Event("input", { bubbles: true }));
      input.dispatchEvent(new Event("change", { bubbles: true }));
    }, []);

    const onDecrease = useCallback(() => {
      setQuantity((prev) => {
        const newQty = prev - 1;

        if (newQty < min) return prev;

        requestAnimationFrame(() => {
          onSyncNative(newQty);
        });

        return newQty;
      });
    }, [onSyncNative, min]);

    const onIncrease = useCallback(() => {
      setQuantity((prev) => {
        const newQty = prev + 1;

        if (newQty > max) return prev;

        requestAnimationFrame(() => {
          onSyncNative(newQty);
        });

        return newQty;
      });
    }, [onSyncNative, max]);

    useEffect(() => {
      const input = inputRef.current;
      if (!input) return;

      input.defaultValue = String(
        calculateValueWithBoundaries(defaultValue, min, max),
      );
    }, [defaultValue, max, min]);

    return (
      <div className="key-quantity-wrapper">
        <input
          ref={inputRef}
          type="number"
          min={min}
          max={max}
          step={step}
          {...rest}
          className="key-quantity-native"
        />

        <span className="key-quantity">
          <Button
            variant="secondary"
            type="button"
            disabled={min === quantity}
            onClick={onDecrease}
          >
            <Minus size={15} />
          </Button>
          <p key={quantity} className="key-quantity-holder">
            {quantity}
          </p>
          <Button
            variant="secondary"
            type="button"
            disabled={max === quantity}
            onClick={onIncrease}
          >
            <Plus size={15} />
          </Button>
        </span>
      </div>
    );
  },
);
