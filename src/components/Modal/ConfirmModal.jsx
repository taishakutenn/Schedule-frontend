import { useState } from "react";
import Button from "../Button/Button";
import { Modal } from "./Modal";
import "./confirmModal.css";

/**
 * Универсальное окно подтверждения действия
 *
 * @param {Object} props
 * @param {boolean} props.isOpen - Флаг, обозначающий, открыто ли окно
 * @param {() => void} props.onClose - Колбек-функция для закрытия окна
 * @param {() => (void | Promise<void>)} props.onConfirm - Действие при подтверждении
 * @param {"small" | "medium" | "large"} [props.size="medium"] - Размер окна
 * @param {string} [props.title="Окно подтверждения"] - Заголовок окна
 * @param {string} [props.confirmText="Да"] - Текст кнопки подтверждения
 * @param {string} [props.cancelText="Нет"] - Текст кнопки отмены
 * @param {string} [props.confirmVariant="danger"] - Вариант кнопки подтверждения
 * @param {React.ReactNode} props.children - Текст подтверждения
 */
export function ConfirmModal({
  isOpen,
  onClose,
  onConfirm,
  size = "medium",
  title = "Окно подтверждения",
  confirmText = "Да",
  cancelText = "Нет",
  confirmVariant = "danger",
  children,
}) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleClose = () => {
    if (isSubmitting) return;
    setError(null);
    onClose();
  };

  // Закрываем окно только после успешного ответа сервера.
  const handleConfirm = async () => {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(err?.message ?? "Не удалось выполнить действие");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} size={size} title={title}>
      <div className="confirm-modal">
        {children}
        {error && <p className="confirm-modal__error" role="alert">{error}</p>}
        <div className="confirm-modal__actions">
          <Button variant={confirmVariant} onClick={handleConfirm} disabled={isSubmitting}>
            {isSubmitting ? "Выполняется…" : confirmText}
          </Button>
          <Button variant="secondary" onClick={handleClose} disabled={isSubmitting}>
            {cancelText}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
