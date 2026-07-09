import { ChevronDown } from "lucide-react";
import {
  forwardRef,
  ReactNode,
  useCallback,
  useEffect,
  useId,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { clnames } from "../util";

export type SelectOption = {
  value: string;
  label: ReactNode;
  disabled?: boolean;
};

export type SelectGroup = {
  label: string;
  options: SelectOption[];
};

export type SelectItem = SelectOption | SelectGroup;

type SelectProps = {
  name: string;
  items: SelectItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  form?: string;
  id?: string;
  className?: string;
  triggerClassName?: string;
  listClassName?: string;
  optionClassName?: string;
  groupLabelClassName?: string;
  renderValue?: (option: SelectOption | undefined) => ReactNode;
  renderOption?: (option: SelectOption, selected: boolean) => ReactNode;
};

function isGroup(item: SelectItem): item is SelectGroup {
  return "options" in item;
}

function flattenItems(items: SelectItem[]): SelectOption[] {
  return items.flatMap((item) => (isGroup(item) ? item.options : [item]));
}

function findOption(
  items: SelectItem[],
  value: string,
): SelectOption | undefined {
  return flattenItems(items).find((option) => option.value === value);
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      name,
      items,
      value,
      defaultValue = "",
      onChange,
      placeholder = "Select…",
      disabled = false,
      required = false,
      form,
      id,
      className,
      triggerClassName,
      listClassName,
      optionClassName,
      groupLabelClassName,
      renderValue,
      renderOption,
    },
    ref,
  ) => {
    const generatedId = useId();
    const selectId = id ?? generatedId;
    const listboxId = `${selectId}-listbox`;

    const nativeRef = useRef<HTMLSelectElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const listRef = useRef<HTMLUListElement>(null);

    const isControlled = value !== undefined;
    const [internalValue, setInternalValue] = useState(defaultValue);
    const selectedValue = isControlled ? value : internalValue;

    const [open, setOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(-1);

    const options = useMemo(() => flattenItems(items), [items]);
    const selectedOption = useMemo(
      () => findOption(items, selectedValue),
      [items, selectedValue],
    );
    const enabledOptions = useMemo(
      () => options.filter((option) => !option.disabled),
      [options],
    );

    useImperativeHandle(ref, () => nativeRef.current as HTMLSelectElement);

    useEffect(() => {
      const list = listRef.current;
      if (!list) return;

      const selected = list.querySelector("[aria-selected='true']");
      if (selected == null) return;

      requestAnimationFrame(() =>
        selected.scrollIntoView({ behavior: "smooth" }),
      );
    }, [open]);

    const syncNativeSelect = useCallback((nextValue: string) => {
      const native = nativeRef.current;
      if (!native || native.value === nextValue) return;

      native.value = nextValue;
      native.dispatchEvent(new Event("input", { bubbles: true }));
      native.dispatchEvent(new Event("change", { bubbles: true }));
    }, []);

    const selectOption = useCallback(
      (nextValue: string) => {
        const option = findOption(items, nextValue);
        if (!option || option.disabled) return;

        if (!isControlled) setInternalValue(nextValue);
        onChange?.(nextValue);
        syncNativeSelect(nextValue);
        setOpen(false);
        setHighlightedIndex(-1);
      },
      [isControlled, items, onChange, syncNativeSelect],
    );

    useEffect(() => {
      syncNativeSelect(selectedValue);

      // NOTE: after syncing the native value, bubble change when disabled, items, or required change
      // Important for form validation (it fixes scenario where HTML validation constraints skips "disabled + required" fields)
      nativeRef.current?.dispatchEvent(new Event("change", { bubbles: true }));
    }, [selectedValue, syncNativeSelect, disabled, items, required]);

    const updateListPosition = useCallback(() => {
      const trigger = triggerRef.current;
      const list = listRef.current;
      if (!trigger || !list) return;

      const rect = trigger.getBoundingClientRect();
      const gap = 0;
      const maxHeight = 256;
      const spaceBelow = window.innerHeight - rect.bottom - gap;
      const openUp =
        spaceBelow < Math.min(maxHeight, 120) && rect.top > spaceBelow;

      list.style.width = `${rect.width}px`;
      list.style.left = `${rect.left}px`;

      if (openUp) {
        list.style.top = "auto";
        list.style.bottom = `${window.innerHeight - rect.top + gap}px`;
        list.style.maxHeight = `${Math.min(maxHeight, rect.top - gap)}px`;
      } else {
        list.style.bottom = "auto";
        list.style.top = `${rect.bottom + gap}px`;
        list.style.maxHeight = `${Math.min(maxHeight, spaceBelow)}px`;
      }
    }, []);

    useEffect(() => {
      if (!open) return;

      const list = listRef.current;
      if (!list) return;

      updateListPosition();
      list.showPopover();

      const handleReposition = () => updateListPosition();
      window.addEventListener("resize", handleReposition);
      window.addEventListener("scroll", handleReposition, true);

      return () => {
        list.hidePopover();
        window.removeEventListener("resize", handleReposition);
        window.removeEventListener("scroll", handleReposition, true);
      };
    }, [open, updateListPosition]);

    useEffect(() => {
      if (!open) return;

      const handlePointerDown = (event: MouseEvent) => {
        const target = event.target as Node;
        if (
          containerRef.current?.contains(target) ||
          listRef.current?.contains(target)
        ) {
          return;
        }

        setOpen(false);
        setHighlightedIndex(-1);
      };

      document.addEventListener("mousedown", handlePointerDown);
      return () => document.removeEventListener("mousedown", handlePointerDown);
    }, [open]);

    useEffect(() => {
      if (!open) return;

      const selectedIndex = enabledOptions.findIndex(
        (option) => option.value === selectedValue,
      );
      setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
    }, [open, enabledOptions, selectedValue]);

    const moveHighlight = (direction: 1 | -1) => {
      if (enabledOptions.length === 0) return;

      setHighlightedIndex((current) => {
        const start = current < 0 ? 0 : current;
        const next =
          (start + direction + enabledOptions.length) % enabledOptions.length;
        return next;
      });
    };

    const handleTriggerKeyDown = (
      event: React.KeyboardEvent<HTMLButtonElement>,
    ) => {
      if (disabled) return;

      switch (event.key) {
        case " ":
        case "Enter":
          event.preventDefault();
          if (!open) {
            setOpen(true);
          } else if (highlightedIndex >= 0) {
            selectOption(enabledOptions[highlightedIndex].value);
          }
          break;
        case "ArrowDown":
          event.preventDefault();
          if (!open) setOpen(true);
          else moveHighlight(1);
          break;
        case "ArrowUp":
          event.preventDefault();
          if (!open) setOpen(true);
          else moveHighlight(-1);
          break;
        case "Escape":
          event.preventDefault();
          setOpen(false);
          setHighlightedIndex(-1);
          break;
        case "Tab":
          setOpen(false);
          setHighlightedIndex(-1);
          break;
      }
    };

    const displayValue = renderValue
      ? renderValue(selectedOption)
      : (selectedOption?.label ?? placeholder);

    let optionIndex = -1;

    return (
      <div
        ref={containerRef}
        className={clnames("select", className, disabled && "select-disabled")}
      >
        <select
          ref={nativeRef}
          id={selectId}
          name={name}
          form={form}
          required={required}
          disabled={disabled}
          defaultValue={defaultValue}
          className="select-native"
          tabIndex={-1}
          aria-hidden="true"
        >
          {
            <option
              value=""
              hidden={required || undefined}
              disabled={required || undefined}
            />
          }
          {options.map((option) => (
            <option
              key={option.value}
              value={option.value}
              disabled={option.disabled}
            >
              {typeof option.label === "string" ? option.label : option.value}
            </option>
          ))}
        </select>

        <button
          ref={triggerRef}
          type="button"
          className={clnames("select-trigger", triggerClassName)}
          disabled={disabled}
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-controls={listboxId}
          onClick={() => !disabled && setOpen((prev) => !prev)}
          onKeyDown={handleTriggerKeyDown}
        >
          <span
            className={clnames(
              "select-value",
              !selectedOption && "select-placeholder",
            )}
          >
            {displayValue}
          </span>
          <ChevronDown
            className={clnames("select-chevron", open && "select-chevron-open")}
            aria-hidden="true"
          />
        </button>

        {open && (
          <ul
            ref={listRef}
            id={listboxId}
            popover="manual"
            role="listbox"
            aria-labelledby={selectId}
            className={clnames("select-list", listClassName)}
          >
            {items.map((item) => {
              if (isGroup(item)) {
                return (
                  <li key={item.label} role="presentation">
                    <span
                      className={clnames(
                        "select-group-label",
                        groupLabelClassName,
                      )}
                    >
                      {item.label}
                    </span>
                    <ul role="group" aria-label={item.label}>
                      {item.options.map((option) => {
                        optionIndex += 1;
                        const index = optionIndex;
                        const selected = option.value === selectedValue;
                        const highlighted = index === highlightedIndex;

                        return (
                          <li
                            key={option.value}
                            role="option"
                            aria-selected={selected}
                            aria-disabled={option.disabled || undefined}
                            className={clnames(
                              "select-option",
                              optionClassName,
                              selected && "select-option-selected",
                              highlighted && "select-option-highlighted",
                              option.disabled && "select-option-disabled",
                            )}
                            onMouseEnter={() =>
                              !option.disabled && setHighlightedIndex(index)
                            }
                            onClick={() => selectOption(option.value)}
                          >
                            {renderOption
                              ? renderOption(option, selected)
                              : option.label}
                          </li>
                        );
                      })}
                    </ul>
                  </li>
                );
              }

              optionIndex += 1;
              const index = optionIndex;
              const selected = item.value === selectedValue;
              const highlighted = index === highlightedIndex;

              return (
                <li
                  key={item.value}
                  role="option"
                  aria-selected={selected}
                  aria-disabled={item.disabled || undefined}
                  className={clnames(
                    "select-option",
                    optionClassName,
                    selected && "select-option-selected",
                    highlighted && "select-option-highlighted",
                    item.disabled && "select-option-disabled",
                  )}
                  onMouseEnter={() =>
                    !item.disabled && setHighlightedIndex(index)
                  }
                  onClick={() => selectOption(item.value)}
                >
                  {renderOption ? renderOption(item, selected) : item.label}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    );
  },
);

Select.displayName = "Select";
