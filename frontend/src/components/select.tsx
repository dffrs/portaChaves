import { ChevronDown, X } from "lucide-react";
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

type SelectPropsBase = {
  name: string;
  items: SelectItem[];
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
  renderOption?: (option: SelectOption, selected: boolean) => ReactNode;
};

export type SingleSelectProps = SelectPropsBase & {
  multiple?: false;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  renderValue?: (option: SelectOption | undefined) => ReactNode;
};

export type MultipleSelectProps = SelectPropsBase & {
  multiple: true;
  value?: string[];
  defaultValue?: string[];
  onChange?: (value: string[]) => void;
  renderValue?: (options: SelectOption[]) => ReactNode;
};

export type SelectProps = SingleSelectProps | MultipleSelectProps;

export function getSelectFormValues(
  formData: FormData,
  name: string,
  multiple: true,
): string[];
export function getSelectFormValues(
  formData: FormData,
  name: string,
  multiple: false,
): string;
export function getSelectFormValues(
  formData: FormData,
  name: string,
  multiple: boolean,
) {
  return multiple
    ? formData.getAll(name).map(String)
    : String(formData.get(name) ?? "");
}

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

function findOptions(items: SelectItem[], values: string[]): SelectOption[] {
  const flat = flattenItems(items);
  return values
    .map((value) => flat.find((option) => option.value === value))
    .filter((option): option is SelectOption => option !== undefined);
}

function externalToInternal(
  multiple: boolean,
  external: string | string[] | undefined,
): string[] {
  if (multiple) return (external as string[] | undefined) ?? [];
  const single = external as string | undefined;
  return single ? [single] : [];
}

function defaultInternalValues(
  multiple: boolean,
  props: SelectProps,
): string[] {
  if (multiple) {
    return (props as MultipleSelectProps).defaultValue ?? [];
  }
  const single = (props as SingleSelectProps).defaultValue ?? "";
  return single ? [single] : [];
}

type SelectTriggerValueSingleProps = {
  selectedOption: SelectOption | undefined;
  placeholder: string;
  renderValue?: (option: SelectOption | undefined) => ReactNode;
};

const SelectTriggerValueSingle = ({
  selectedOption,
  placeholder,
  renderValue,
}: SelectTriggerValueSingleProps) => {
  if (renderValue) return renderValue(selectedOption);
  return selectedOption?.label ?? placeholder;
};

type SelectTriggerValueMultipleProps = {
  selectedOptions: SelectOption[];
  placeholder: string;
  renderValue?: (options: SelectOption[]) => ReactNode;
  onRemove: (value: string) => void;
};

const SelectTriggerValueMultiple = ({
  selectedOptions,
  placeholder,
  renderValue,
  onRemove,
}: SelectTriggerValueMultipleProps) => {
  if (renderValue) return renderValue(selectedOptions);

  if (selectedOptions.length === 0) {
    return <span className="select-placeholder">{placeholder}</span>;
  }

  return selectedOptions.map((option) => (
    <span key={option.value} className="select-pill">
      <span className="select-pill-label">{option.label}</span>
      <span
        role="button"
        className="select-pill-remove"
        aria-label={`Remove ${typeof option.label === "string" ? option.label : option.value}`}
        onClick={(event) => {
          event.stopPropagation();
          onRemove(option.value);
        }}
      >
        <X size={12} aria-hidden="true" />
      </span>
    </span>
  ));
};

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  (props, ref) => {
    const {
      name,
      items,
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
      renderOption,
      multiple = false,
    } = props;

    const singleNativeDefault = !multiple
      ? ((props as SingleSelectProps).defaultValue ?? "")
      : "";

    const generatedId = useId();
    const selectId = id ?? generatedId;
    const listboxId = `${selectId}-listbox`;

    const nativeRef = useRef<HTMLSelectElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const triggerRef = useRef<HTMLButtonElement>(null);
    const listRef = useRef<HTMLUListElement>(null);

    const isControlled = props.value !== undefined;
    const [internalValues, setInternalValues] = useState(() =>
      defaultInternalValues(multiple, props),
    );

    const selectedValues: string[] = isControlled
      ? externalToInternal(multiple, props.value)
      : internalValues;

    const [open, setOpen] = useState(false);
    const [highlightedIndex, setHighlightedIndex] = useState(-1);

    const options = useMemo(() => flattenItems(items), [items]);
    const selectedOptions = useMemo(
      () => findOptions(items, selectedValues),
      [items, selectedValues],
    );
    const selectedOption = selectedOptions[0];
    const enabledOptions = useMemo(
      () => options.filter((option) => !option.disabled),
      [options],
    );

    useImperativeHandle(ref, () => nativeRef.current as HTMLSelectElement);

    const isOptionSelected = useCallback(
      (optionValue: string) => selectedValues.includes(optionValue),
      [selectedValues],
    );

    useEffect(() => {
      const list = listRef.current;
      if (!list) return;

      const selected = list.querySelector("[aria-selected='true']");
      if (selected == null) return;

      requestAnimationFrame(() =>
        selected.scrollIntoView({ behavior: "smooth" }),
      );
    }, [open]);

    const syncNativeSelect = useCallback(
      (nextValues: string[]) => {
        const native = nativeRef.current;
        if (!native) return;

        const singleValue = nextValues[0] ?? "";
        let changed = false;

        Array.from(native.options).forEach((option) => {
          const shouldSelect = multiple
            ? nextValues.includes(option.value)
            : option.value === singleValue;

          if (option.selected !== shouldSelect) {
            option.selected = shouldSelect;
            changed = true;
          }
        });

        if (!multiple && native.value !== singleValue) {
          native.value = singleValue;
          changed = true;
        }

        if (changed) {
          native.dispatchEvent(new Event("input", { bubbles: true }));
          native.dispatchEvent(new Event("change", { bubbles: true }));
        }
      },
      [multiple],
    );

    const applyValues = useCallback(
      (nextValues: string[]) => {
        if (!isControlled) setInternalValues(nextValues);

        if (multiple) {
          (props as MultipleSelectProps).onChange?.(nextValues);
        } else {
          (props as SingleSelectProps).onChange?.(nextValues[0] ?? "");
        }

        syncNativeSelect(nextValues);
      },
      [isControlled, multiple, props, syncNativeSelect],
    );

    const selectOption = useCallback(
      (nextValue: string) => {
        const option = findOption(items, nextValue);
        if (!option || option.disabled) return;

        const nextValues = multiple
          ? selectedValues.includes(nextValue)
            ? selectedValues.filter((value) => value !== nextValue)
            : [...selectedValues, nextValue]
          : [nextValue];

        applyValues(nextValues);

        if (!multiple) {
          setOpen(false);
          setHighlightedIndex(-1);
        }
      },
      [applyValues, items, multiple, selectedValues],
    );

    const removeValue = useCallback(
      (valueToRemove: string) => {
        if (!multiple) return;
        applyValues(selectedValues.filter((value) => value !== valueToRemove));
      },
      [applyValues, multiple, selectedValues],
    );

    useEffect(() => {
      syncNativeSelect(selectedValues);

      // NOTE: after syncing the native value, bubble change when disabled, items, or required change
      // Important for form validation (it fixes scenario where HTML validation constraints skips "disabled + required" fields)
      nativeRef.current?.dispatchEvent(new Event("change", { bubbles: true }));
    }, [selectedValues, syncNativeSelect, disabled, items, required]);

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

      const selectedIndex = enabledOptions.findIndex((option) =>
        isOptionSelected(option.value),
      );
      setHighlightedIndex(selectedIndex >= 0 ? selectedIndex : 0);
    }, [open, enabledOptions, isOptionSelected]);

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
          multiple={multiple || undefined}
          defaultValue={multiple ? undefined : singleNativeDefault}
          className="select-native"
          tabIndex={-1}
          aria-hidden="true"
        >
          {!multiple && (
            <option
              value=""
              hidden={required || undefined}
              disabled={required || undefined}
            />
          )}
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
          className={clnames(
            "select-trigger",
            multiple && "select-trigger-multiple",
            triggerClassName,
          )}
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
              multiple && "select-value-multiple",
              !multiple && !selectedOption && "select-placeholder",
              multiple && selectedOptions.length === 0 && "select-placeholder",
            )}
          >
            {multiple ? (
              <SelectTriggerValueMultiple
                selectedOptions={selectedOptions}
                placeholder={placeholder}
                renderValue={(props as MultipleSelectProps).renderValue}
                onRemove={removeValue}
              />
            ) : (
              <SelectTriggerValueSingle
                selectedOption={selectedOption}
                placeholder={placeholder}
                renderValue={(props as SingleSelectProps).renderValue}
              />
            )}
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
            aria-multiselectable={multiple || undefined}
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
                        const selected = isOptionSelected(option.value);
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
              const selected = isOptionSelected(item.value);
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
