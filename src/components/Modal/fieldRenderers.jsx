import { Input } from "../Input/Input";

/**
 * Реестр рендереров полей формы по типу поля из конфига хендбука.
 *
 * Каждый рендерер получает единый набор пропсов:
 * { fieldName, field, value, onChange, disabled },
 * где onChange - колбек, принимающий новое значение поля (не событие).
 *
 * Поле без type в конфиге рисуется как text.
 * Новый тип поля добавляется сюда одной записью.
 */
export const fieldRenderers = {
  // Текстовое поле (тип по умолчанию)
  text: ({ value, onChange, disabled }) => (
    <Input size="large" value={value} onChange={(event) => onChange(event.target.value)} disabled={disabled} />
  ),

  // Выпадающий список, варианты берутся из field.options
  select: ({ field, value, onChange, disabled }) => (
    <select
      className="handbook-form-modal__select"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      disabled={disabled}
    >
      <option value="">Не выбрано</option>
      {(field.options ?? []).map((option) => (
        <option key={option} value={option}>
          {option}
        </option>
      ))}
    </select>
  ),

  // Флаг "да/нет"
  boolean: ({ value, onChange, disabled }) => (
    <input
      type="checkbox"
      checked={Boolean(value)}
      onChange={(event) => onChange(event.target.checked)}
      disabled={disabled}
    />
  ),
};

/**
 * Возвращает рендерер для поля конфига,
 * отсутствующий или неизвестный тип трактуется как text
 *
 * @param {Object} field - Поле из конфига хендбука
 */
export const getFieldRenderer = (field) => fieldRenderers[field.type ?? "text"] ?? fieldRenderers.text;
