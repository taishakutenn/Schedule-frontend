import Button from "../Button/Button";
import { Modal } from "./Modal";
import "./confirmModal.css";

/**
 * Универсальное окно подтверждения действия
 *
 * @param {Object} props
 * @param {boolean} props.isOpen - Флаг, обозначающий, открыто ли окно
 * @param {() => void} props.onClose - Колбек-функция для закрытия окна
 * @param {() => void} props.onConfirm - Колбек-функция, вызываемая при подтверждении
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
  // Подтверждение выполняет действие и закрывает окно
  const handleConfirm = () => {
    onConfirm();
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} size={size} title={title}>
      <div className="confirm-modal">
        {children}
        <div className="confirm-modal__actions">
          <Button variant={confirmVariant} onClick={handleConfirm}>
            {confirmText}
          </Button>
          <Button variant="secondary" onClick={onClose}>
            {cancelText}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
