'use client';

import {
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  memo,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';

import { CaretDownFill, CaretRightFill, CheckLg, Search, XLg } from 'react-bootstrap-icons';

import { cx } from '../../helpers/class-name.helper';
import { named } from '../../helpers/component.helper';
import { isFormShortcut } from '../../helpers/form-keys.helper';
import { resolveLabel } from '../../helpers/label.helper';
import { matchesSearch } from '../../helpers/text.helper';
import { useUi } from '../../theme/context';
import Input from '../Input';
import Popover from '../Popover';

import styles from './index.module.scss';

export type TreeSelectNode = {
  value: string;
  label: string;
  children?: TreeSelectNode[];
  /** Shown and reachable by the keyboard, never selected. */
  isDisabled?: boolean;
};

export type TreeSelectLabels = {
  search: string;
  empty: string;
  /** The clear button of the dropdown trigger (3.5, `isClearable`). */
  clear: string;
};

type BaseProps = {
  nodes: TreeSelectNode[];
  /** The tree's accessible name ("Kategoriler"). */
  label: string;
  /** Controlled expanded node values; uncontrolled when omitted. */
  expanded?: string[];
  onExpandedChange?: (expanded: string[]) => void;
  /** A search field above the tree: matches stay with their ancestors, which open. */
  hasSearch?: boolean;
  labels?: Partial<TreeSelectLabels>;
  className?: string;
  testId?: string;
  /**
   * Dropdown (3.5): a field trigger drawn as `Select` / `Combobox` (the selected node's path, or
   * its labels when multiple) opens the tree in a popover; `label` names the trigger and the tree.
   * The props below apply to the trigger only.
   */
  isDropdown?: boolean;
  /** The trigger's text while nothing is selected (default `labels.selectPlaceholder`). */
  placeholder?: string;
  /** `sm` for dense rows (toolbars); the form size is `md`. */
  size?: 'sm' | 'md';
  /** An icon at the start of the trigger. */
  icon?: ReactNode;
  /** A clear button on the trigger while something is selected (`labels.clear`). */
  isClearable?: boolean;
  isDisabled?: boolean;
  /** The trigger's id (`Field`'s `FieldChildProps`). */
  id?: string;
  required?: boolean;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
  /** Focus left the trigger and its popover (they count as one control). */
  onBlur?: (event: FocusEvent<HTMLElement>) => void;
};

type SingleProps = BaseProps & {
  isMultiple?: false;
  /** The selected value; activating it again clears it. */
  value: string | null;
  onChange: (value: string | null) => void;
};

type MultipleProps = BaseProps & {
  isMultiple: true;
  value: string[];
  onChange: (value: string[]) => void;
};

export type TreeSelectProps = SingleProps | MultipleProps;

type VisibleNode = {
  node: TreeSelectNode;
  parent: string | null;
  hasChildren: boolean;
  isExpanded: boolean;
};

/** The nodes that match, with their ancestors; a matching node keeps its whole subtree. */
const filterTree = (
  nodes: TreeSelectNode[],
  query: string,
  opened: Set<string>,
): TreeSelectNode[] =>
  nodes.flatMap(node => {
    if (matchesSearch(node.label, query)) return [node];
    const children = filterTree(node.children ?? [], query, opened);
    if (children.length === 0) return [];
    opened.add(node.value);

    return [{ ...node, children }];
  });

/** The rows in view, in document order: what the arrow keys walk. */
const flatten = (
  nodes: TreeSelectNode[],
  expanded: Set<string>,
  parent: string | null = null,
  out: VisibleNode[] = [],
): VisibleNode[] => {
  for (const node of nodes) {
    const hasChildren = Boolean(node.children?.length);
    const isExpanded = hasChildren && expanded.has(node.value);
    out.push({ node, parent, hasChildren, isExpanded });
    if (isExpanded) flatten(node.children as TreeSelectNode[], expanded, node.value, out);
  }

  return out;
};

/** Each node's labels from the root down: what the dropdown trigger shows for a selection. */
const pathsOf = (
  nodes: TreeSelectNode[],
  parent: string[] = [],
  out = new Map<string, string[]>(),
): Map<string, string[]> => {
  for (const node of nodes) {
    const path = [...parent, node.label];
    out.set(node.value, path);
    pathsOf(node.children ?? [], path, out);
  }

  return out;
};

/** Category tree: expand and collapse, single or multiple choice, search (ARIA tree, 3.1). */
const TreeSelect = (props: TreeSelectProps) => {
  const {
    nodes,
    label,
    expanded: controlledExpanded,
    onExpandedChange,
    hasSearch,
    labels: labelProps,
    className,
    testId,
    isDropdown,
    placeholder,
    size = 'md',
    icon,
    isClearable,
    isDisabled,
    id,
    required,
    'aria-invalid': isInvalid,
    'aria-describedby': describedBy,
    onBlur,
  } = props;
  const { labels: config } = useUi();
  const treeId = useId();
  const generatedId = useId();
  const baseId = id ?? generatedId;
  const rootRef = useRef<HTMLSpanElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [anchorWidth, setAnchorWidth] = useState(0);
  const [innerExpanded, setInnerExpanded] = useState<string[]>([]);
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState<string | null>(null);
  const itemRefs = useRef(new Map<string, HTMLLIElement>());
  /* Set by the keyboard: the newly focused item takes the focus after the render that shows it. */
  const pendingFocusRef = useRef<string | null>(null);

  const expandedList = controlledExpanded ?? innerExpanded;
  const selected = useMemo(
    () => new Set(props.isMultiple ? props.value : props.value === null ? [] : [props.value]),
    [props.isMultiple, props.value],
  );

  const { tree, expanded } = useMemo(() => {
    const open = new Set(expandedList);
    const term = query.trim();
    if (!term) return { tree: nodes, expanded: open };

    return { tree: filterTree(nodes, term, open), expanded: open };
  }, [nodes, expandedList, query]);

  const visible = useMemo(() => flatten(tree, expanded), [tree, expanded]);

  useEffect(() => {
    const value = pendingFocusRef.current;
    if (value === null) return;
    pendingFocusRef.current = null;
    itemRefs.current.get(value)?.focus();
  });

  const setExpanded = (value: string, isOpen: boolean) => {
    const next = isOpen
      ? [...expandedList.filter(item => item !== value), value]
      : expandedList.filter(item => item !== value);
    if (controlledExpanded === undefined) setInnerExpanded(next);
    onExpandedChange?.(next);
  };

  const choose = (node: TreeSelectNode) => {
    if (node.isDisabled) return;
    if (props.isMultiple) {
      props.onChange(
        selected.has(node.value)
          ? props.value.filter(item => item !== node.value)
          : [...props.value, node.value],
      );
    } else if (isDropdown) {
      /* The dropdown clears with its clear button; choosing the selected node again keeps it. */
      if (!selected.has(node.value)) props.onChange(node.value);
      setIsOpen(false);
    } else {
      props.onChange(selected.has(node.value) ? null : node.value);
    }
  };

  const focusValue = (value: string) => {
    pendingFocusRef.current = value;
    setFocused(value);
  };

  /* One Tab stop: the focused item if it is in view, else the first selected, else the first. */
  const tabStop =
    visible.find(item => item.node.value === focused)?.node.value ??
    visible.find(item => selected.has(item.node.value))?.node.value ??
    visible[0]?.node.value;

  const handleKeyDown = (event: KeyboardEvent<HTMLUListElement>) => {
    /* A tree in the page leaves Ctrl/Cmd+Enter to the form; an open dropdown takes it as Enter. */
    if (!isDropdown && isFormShortcut(event)) return;
    const index = visible.findIndex(item => itemRefs.current.get(item.node.value) === event.target);
    if (index < 0) return;
    const item = visible[index];
    const { value } = item.node;

    const go = (target: VisibleNode | undefined) => target && focusValue(target.node.value);

    switch (event.key) {
      case 'ArrowDown':
        go(visible[index + 1]);
        break;
      case 'ArrowUp':
        go(visible[index - 1]);
        break;
      case 'Home':
        go(visible[0]);
        break;
      case 'End':
        go(visible.at(-1));
        break;
      case 'ArrowRight':
        if (item.hasChildren && !item.isExpanded) setExpanded(value, true);
        else if (item.isExpanded) go(visible[index + 1]);
        break;
      case 'ArrowLeft':
        if (item.isExpanded) setExpanded(value, false);
        else if (item.parent !== null) focusValue(item.parent);
        break;
      case 'Enter':
      case ' ':
        choose(item.node);
        break;
      default:
        return;
    }
    event.preventDefault();
  };

  const renderNodes = (list: TreeSelectNode[], level: number): ReactNode =>
    list.map((node, position) => {
      const hasChildren = Boolean(node.children?.length);
      const isExpanded = hasChildren && expanded.has(node.value);
      const isSelected = selected.has(node.value);

      return (
        <li
          key={node.value}
          ref={element => {
            if (element) itemRefs.current.set(node.value, element);
            else itemRefs.current.delete(node.value);
          }}
          role="treeitem"
          aria-level={level}
          aria-setsize={list.length}
          aria-posinset={position + 1}
          aria-expanded={hasChildren ? isExpanded : undefined}
          aria-selected={isSelected}
          aria-disabled={node.isDisabled || undefined}
          tabIndex={node.value === tabStop ? 0 : -1}
          className={styles.item}
          onFocus={event => {
            if (event.target === event.currentTarget) setFocused(node.value);
          }}
        >
          <div
            className={cx(
              styles.row,
              isSelected && styles['row--selected'],
              node.isDisabled && styles['row--disabled'],
            )}
            onClick={() => {
              focusValue(node.value);
              choose(node);
            }}
          >
            <span
              aria-hidden
              className={cx(styles.toggle, isExpanded && styles['toggle--open'])}
              onClick={event => {
                if (!hasChildren) return;
                event.stopPropagation();
                focusValue(node.value);
                setExpanded(node.value, !isExpanded);
              }}
            >
              {hasChildren && <CaretRightFill />}
            </span>
            {props.isMultiple && (
              <span aria-hidden className={styles.check}>
                {isSelected && <CheckLg />}
              </span>
            )}
            <span className={styles.label} title={node.label}>
              {node.label}
            </span>
          </div>
          {isExpanded && (
            <ul role="group" className={styles.group}>
              {renderNodes(node.children as TreeSelectNode[], level + 1)}
            </ul>
          )}
        </li>
      );
    });

  const searchLabel = hasSearch
    ? resolveLabel('TreeSelect.labels.search', labelProps?.search, config?.treeSelect?.search)
    : '';

  const body = (
    <div
      className={cx(styles.treeSelect, isDropdown ? styles.dropdown__body : className)}
      data-testid={isDropdown ? undefined : testId}
      /* The trigger's width: the panel is as wide (`.dropdown__body`), as in `Combobox`. */
      style={
        isDropdown && anchorWidth > 0
          ? ({ '--ui-tree-anchor': `${anchorWidth}px` } as CSSProperties)
          : undefined
      }
    >
      {hasSearch && (
        <Input
          ref={searchRef}
          type="search"
          size="sm"
          value={query}
          onChange={event => setQuery(event.target.value)}
          /* ↓ moves from the search into the tree (3.5), onto its Tab stop. */
          onKeyDown={event => {
            if (event.key !== 'ArrowDown' || tabStop === undefined) return;
            event.preventDefault();
            focusValue(tabStop);
          }}
          aria-label={searchLabel}
          placeholder={searchLabel}
          aria-controls={visible.length > 0 ? treeId : undefined}
          prefix={<Search aria-hidden />}
        />
      )}

      {visible.length === 0 ? (
        <p role="status" className={styles.empty}>
          {resolveLabel('TreeSelect.labels.empty', labelProps?.empty, config?.treeSelect?.empty)}
        </p>
      ) : (
        <ul
          id={treeId}
          role="tree"
          aria-label={label}
          aria-multiselectable={props.isMultiple || undefined}
          className={styles.tree}
          onKeyDown={handleKeyDown}
        >
          {renderNodes(tree, 1)}
        </ul>
      )}
    </div>
  );

  /*
   * Closing returns the focus to the trigger (as `Select` and `Combobox` do) unless it already went
   * somewhere: Tab out of the popover moves it to the next stop on purpose.
   */
  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (wasOpenRef.current && !isOpen) {
      const active = document.activeElement;
      if (!active || active === document.body || rootRef.current?.contains(active)) {
        (rootRef.current?.firstElementChild as HTMLElement | null)?.focus();
      }
    }
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  if (!isDropdown) return body;

  const paths = pathsOf(nodes);
  const shown = [...selected].filter(value => paths.has(value));
  const valueText =
    shown.length === 0
      ? null
      : props.isMultiple
        ? shown.map(value => paths.get(value)?.at(-1)).join(', ')
        : (paths.get(shown[0]) as string[]).join(' › ');
  const canClear = Boolean(isClearable && valueText && !isDisabled);

  const open = (next: boolean) => {
    if (next) setAnchorWidth((rootRef.current as HTMLSpanElement).offsetWidth);
    else setQuery('');
    setIsOpen(next);
  };

  /*
   * `onBlur` as in `Select`: the trigger, the clear button and the portalled popover are one
   * control. React's focus events bubble through the portal, so the root hears all of them.
   */
  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!onBlur) return;
    const next = event.relatedTarget;
    const controls = rootRef.current?.firstElementChild?.getAttribute('aria-controls');
    const surface = controls ? document.getElementById(controls) : null;
    if (next instanceof Node && (rootRef.current?.contains(next) || surface?.contains(next)))
      return;
    onBlur(event);
  };

  return (
    <span
      ref={rootRef}
      className={cx(styles.dropdown, className)}
      data-testid={testId}
      onBlur={handleBlur}
    >
      <Popover
        label={label}
        isOpen={isOpen}
        onOpenChange={open}
        /* The search box takes the focus once the popover is shown (Popover waits for it). */
        initialFocus={hasSearch ? searchRef : undefined}
        className={styles.dropdown__panel}
        trigger={
          <button
            id={baseId}
            type="button"
            /* `combobox` whose popup is a dialog (ARIA 1.2), as the trigger of `Select`. */
            role="combobox"
            className={cx(
              styles.trigger,
              size === 'sm' && styles['trigger--sm'],
              !valueText && styles['trigger--empty'],
              isOpen && styles['trigger--open'],
              isInvalid && styles['trigger--invalid'],
              canClear && styles['trigger--clearable'],
            )}
            disabled={isDisabled}
            /* The name is the label alone; the trigger's text is the value (`Select`, U01). */
            aria-labelledby={`${baseId}-name`}
            aria-describedby={describedBy}
            aria-invalid={isInvalid || undefined}
            aria-required={required || undefined}
            onKeyDown={event => {
              if (isOpen || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return;
              event.preventDefault();
              open(true);
            }}
          >
            {icon && (
              <span className={styles.trigger__icon} aria-hidden>
                {icon}
              </span>
            )}
            <span className={styles.trigger__value} title={valueText ?? undefined}>
              {valueText ??
                resolveLabel('TreeSelect.placeholder', placeholder, config?.selectPlaceholder)}
            </span>
            <CaretDownFill
              aria-hidden
              className={cx(styles.trigger__chevron, isOpen && styles['trigger__chevron--open'])}
            />
          </button>
        }
      >
        {body}
      </Popover>

      {/* A sibling of the trigger, not inside it (nested interactive), as in `Combobox`. */}
      {canClear && (
        <button
          type="button"
          className={styles.clear}
          aria-label={resolveLabel(
            'TreeSelect.labels.clear',
            labelProps?.clear,
            config?.treeSelect?.clear,
          )}
          onClick={() => {
            if (props.isMultiple) props.onChange([]);
            else props.onChange(null);
            /* The button goes with the selection: the focus stays on the control. */
            (rootRef.current?.firstElementChild as HTMLElement | null)?.focus();
          }}
        >
          <XLg aria-hidden />
        </button>
      )}
      {/* The control's name, outside the trigger: the reason is `Select`'s (U01, 3.23). */}
      <span id={`${baseId}-name`} hidden>
        {label}
      </span>
    </span>
  );
};

export default /*#__PURE__*/ memo(
  /*#__PURE__*/ named(TreeSelect, 'TreeSelect'),
) as typeof TreeSelect;
