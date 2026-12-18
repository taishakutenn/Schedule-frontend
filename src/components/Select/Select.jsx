import { useEffect, useState } from "react";
import handbooksApi from "../../api/handbooks";
import { getIdFieldName } from "../../configs/handbooksConfig";

import "./select.css";

const EMPTY_OPTIONS = [];
const OPTIONS_PAGE_SIZE = 1000; // Максимальный limit, принимаемый API

// Приводит статические варианты к виду { value, label }
const normalizeOptions = (options) =>
  options.map((option) => (typeof option === "object" ? option : { value: option, label: option }));

// Собирает подпись варианта из полей связанной записи
const getRecordLabel = (record, labelFields, fallback) => {
  const label = labelFields
    .map((fieldName) => record[fieldName])
    .filter((fieldValue) => fieldValue !== null && fieldValue !== undefined && fieldValue !== "")
    .join(" ");

  return label || String(fallback);
};

/**
 * Выпадающий список со статическими или загружаемыми из хендбука вариантами.
 *
 * @param {Object} props
 * @param {(string | { value: any, label: string })[]} [props.options] - Статические варианты
 * @param {Object} [props.optionsSource] - Источник динамических вариантов
 * @param {string} props.optionsSource.handbook - Имя хендбука, из которого загружаются записи
 * @param {string} [props.optionsSource.valueField] - Поле значения; по умолчанию id хендбука
 * @param {string[]} [props.optionsSource.labelFields] - Поля подписи; по умолчанию valueField
 * @param {any} props.value - Выбранное значение
 * @param {(value: any) => void} props.onChange - Получает значение выбранного варианта
 * @param {boolean} [props.disabled=false]
 * @param {string} [props.placeholder="Не выбрано"]
 * @param {string} [props.className]
 */
export function Select({
  options = EMPTY_OPTIONS,
  optionsSource = null,
  value,
  onChange,
  disabled = false,
  placeholder = "Не выбрано",
  className,
}) {
  // source в состоянии позволяет отличить результат текущего источника от предыдущего
  const [loadResult, setLoadResult] = useState({ source: null, options: EMPTY_OPTIONS, error: null });

  useEffect(() => {
    if (!optionsSource) {
      return;
    }

    let ignore = false;
    const sourceHandbook = optionsSource.handbook;
    const valueField = optionsSource.valueField ?? getIdFieldName(sourceHandbook);
    const labelFields = optionsSource.labelFields ?? [valueField];

    handbooksApi
      .getAll(sourceHandbook, { page: 1, limit: OPTIONS_PAGE_SIZE })
      .then((records) => {
        if (ignore) return;

        setLoadResult({
          source: optionsSource,
          options: records.map((record) => ({
            value: record[valueField],
            label: getRecordLabel(record, labelFields, record[valueField]),
          })),
          error: null,
        });
      })
      .catch((error) => {
        if (!ignore) {
          setLoadResult({ source: optionsSource, options: EMPTY_OPTIONS, error: error.message });
        }
      });

    // Если select размонтирован или источник сменился, устаревший ответ игнорируется
    return () => {
      ignore = true;
    };
  }, [optionsSource]);

  const isSourceLoaded = loadResult.source === optionsSource;
  const isLoading = Boolean(optionsSource) && !isSourceLoaded;
  const loadError = optionsSource && isSourceLoaded ? loadResult.error : null;
  const renderedOptions = optionsSource
    ? isSourceLoaded
      ? loadResult.options
      : EMPTY_OPTIONS
    : normalizeOptions(options);
  const emptyOptionLabel = isLoading ? "Загрузка..." : loadError ? "Ошибка загрузки" : placeholder;

  return (
    <select
      className={`${className} custom_select`}
      value={value ?? ""}
      onChange={(event) => onChange(event.target.value)}
      disabled={disabled || isLoading || Boolean(loadError)}
      title={loadError ?? undefined}
    >
      <option className="custom_select__placeholder" value="">
        {emptyOptionLabel}
      </option>
      {renderedOptions.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export default Select;
