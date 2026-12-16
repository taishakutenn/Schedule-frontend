import { useState } from "react";
import { Modal } from "../Modal/Modal";
import Button from "../Button/Button";
import { getTableFields } from "../../configs/handbooksConfig";
import { getFieldRenderer } from "./fieldRenderers";

import "./handbookFormModal.css";

// Все проверки "можно ли редактировать поле" живут здесь
function isFieldDisabled(field, mode) {
  // Явный запрет на редактирование из конфига
  if (field.isEditable === false) return true;
  // id-поле нельзя менять у существующей записи
  if (field.isId && mode === "update") return true;
  return false;
}

/**
 * Модальное окно с формой создания/редактирования записи хендбука.
 * Поля формы строятся по конфигу хендбука, начальные значения - из data
 *
 * @param {Object} props
 * @param {boolean} props.isOpen - Флаг, обозначающий, открыто ли окно
 * @param {() => void} props.onClose - Колбек-функция для закрытия окна
 * @param {(values: Object) => void} props.onSubmit - Колбек-функция, получает значения формы при сохранении
 * @param {string} props.handbookName - Название хендбука, по конфигу которого строится форма
 * @param {"create" | "update"} props.mode - Режим формы: создание или редактирование записи
 * @param {Object} [props.data=null] - Запись для предзаполнения полей (режим update)
 * @param {"small" | "medium" | "large"} [props.size="medium"] - Размер окна
 * @param {string} [props.title="Форма записи"] - Заголовок окна
 */
export function HandbookFormModal({
  isOpen,
  onClose,
  onSubmit,
  handbookName,
  mode,
  data = null,
  size = "medium",
  title = "Форма записи",
}) {
  const fields = getTableFields(handbookName);

  // Начальные значения полей: из data для update, пустые для create
  const [values, setValues] = useState(() =>
    Object.fromEntries(Object.keys(fields).map((fieldName) => [fieldName, data?.[fieldName] ?? ""])),
  );

  // Изменение значения одного поля
  const handleFieldChange = (fieldName) => (newValue) => {
    setValues((prev) => ({ ...prev, [fieldName]: newValue }));
  };

  // Сохранение отдаёт значения формы наверх и закрывает окно
  const handleSubmit = () => {
    onSubmit(values);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size={size} title={title}>
      <div className="handbook-form-modal">
        {Object.entries(fields).map(([fieldName, field]) => (
          <label key={fieldName} className="handbook-form-modal__field">
            <p className="handbook-form-modal__label">{field.label}</p>
            {getFieldRenderer(field)({
              fieldName,
              field,
              value: values[fieldName],
              onChange: handleFieldChange(fieldName),
              disabled: isFieldDisabled(field, mode),
            })}
          </label>
        ))}
        <div className="handbook-form-modal__actions">
          <Button onClick={handleSubmit}>Сохранить</Button>
          <Button variant="secondary" onClick={onClose}>
            Отмена
          </Button>
        </div>
      </div>
    </Modal>
  );
}
