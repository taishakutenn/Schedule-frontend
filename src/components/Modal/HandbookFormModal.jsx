import { useState } from "react";
import { Modal } from "./Modal";
import Button from "../Button/Button";
import { getTableFields } from "../../configs/handbooksConfig";
import { buildPayload, getRequiredErrors, isFormFilled } from "../HandbookTable/validation";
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
 * Локально проверяется только заполненность обязательных полей;
 * содержательную валидацию делает бэкенд: если onSubmit бросит ошибку
 * со свойством fieldErrors ({ имяПоля: сообщение }), эти ошибки
 * показываются у полей, а окно не закрывается
 *
 * @param {Object} props
 * @param {boolean} props.isOpen - Флаг, обозначающий, открыто ли окно
 * @param {() => void} props.onClose - Колбек-функция для закрытия окна
 * @param {(values: Object) => Promise<void>} props.onSubmit - Колбек-функция сохранения, получает payload формы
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

  // Ошибки полей: локальные (незаполненные обязательные) и пришедшие с бэкенда
  const [errors, setErrors] = useState({});
  // Общая ошибка сохранения, не привязанная к полю
  const [commonError, setCommonError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Изменение значения одного поля; ошибка поля сбрасывается при правке
  const handleFieldChange = (fieldName) => (newValue) => {
    setValues((prev) => ({ ...prev, [fieldName]: newValue }));
    setErrors((prev) => {
      if (!(fieldName in prev)) return prev;
      const next = { ...prev };
      delete next[fieldName];
      return next;
    });
  };

  // Сохранение: сначала проверка обязательных полей, затем onSubmit.
  // Окно закрывается только при успешном сохранении
  const handleSubmit = async () => {
    const requiredErrors = getRequiredErrors(fields, values);
    if (Object.keys(requiredErrors).length > 0) {
      setErrors(requiredErrors);
      return;
    }

    setIsSubmitting(true);
    setCommonError(null);
    try {
      await onSubmit(buildPayload(fields, values));
      onClose();
    } catch (error) {
      if (error?.fieldErrors) {
        setErrors(error.fieldErrors);
      } else {
        setCommonError(error?.message ?? "Не удалось сохранить запись");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size={size} title={title}>
      <div className="handbook-form-modal">
        {Object.entries(fields).map(([fieldName, field]) => (
          <label
            key={fieldName}
            className={`handbook-form-modal__field${errors[fieldName] ? " handbook-form-modal__field--error" : ""}`}
          >
            <p className="handbook-form-modal__label">
              {field.label}
              {field.isRequired && <span className="handbook-form-modal__required">*</span>}
            </p>
            {getFieldRenderer(field)({
              fieldName,
              field,
              value: values[fieldName],
              onChange: handleFieldChange(fieldName),
              disabled: isFieldDisabled(field, mode),
            })}
            {errors[fieldName] && <p className="handbook-form-modal__error">{errors[fieldName]}</p>}
          </label>
        ))}
        {commonError && <p className="handbook-form-modal__common-error">{commonError}</p>}
        <div className="handbook-form-modal__actions">
          <Button onClick={handleSubmit} disabled={!isFormFilled(fields, values) || isSubmitting}>
            Сохранить
          </Button>
          <Button variant="secondary" onClick={onClose}>
            Отмена
          </Button>
        </div>
      </div>
    </Modal>
  );
}
