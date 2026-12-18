import { useState, useMemo, useEffect } from "react";
import { useHandbookData } from "../../hooks/useHandbookData";
import { HandbookTable } from "../HandbookTable/HandbookTable";
import { ConfirmModal } from "../Modal/ConfirmModal";
import { HandbookFormModal } from "../Modal/HandbookFormModal";
import { Input } from "../Input/Input";
import Button from "../Button/Button";
import handbooksApi from "../../api/handbooks";

import { getIdFieldName } from "../../configs/handbooksConfig";

import "./handbookManager.css";

/**
 * Контейнер для управления таблицей хендбука
 *
 * @param {Object} props
 * @param {String} props.handbookName - Название текущего выбранного хендбука
 */
export function HandbookManager({ handbookName }) {
  // Инпут поиска
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState("");
  // Пагинация
  const [pagination, setPagination] = useState({ pageIndex: 1, pageSize: 20 });
  // Выделенная строка таблицы в формате TanStack
  const [rowSelection, setRowSelection] = useState({});

  // Модальные окна
  const [isModalDeleteOpen, setIsModalDeleteOpen] = useState(false);
  // Режим формы записи: create/update, null - форма закрыта
  const [formModalMode, setFormModalMode] = useState(null);

  // Данные с сервера
  const response = useHandbookData({
    handbookName,
    pagination,
    generalSearchValue: debouncedSearchQuery,
  });

  // Получение данных из выделенной строки
  // id выделенной строки, null если ничего не выделено
  const selectedRowId = Object.keys(rowSelection).find((key) => rowSelection[key]) ?? null;

  const idFieldName = getIdFieldName(handbookName);

  // Полная запись из данных, которые рисует таблица
  const selectedRow = useMemo(
    () => response.data?.find((row) => String(row[idFieldName]) === selectedRowId) ?? null,
    [response.data, selectedRowId, idFieldName],
  );

  // Управление данными
  const handleCreate = async (values) => {
    await handbooksApi.create(handbookName, values);
    response.refetch();
  };

  const handleUpdate = (values) => {
    console.log("Запись обновлена", values);
  };

  const handleDelete = async () => {
    if (!selectedRow) throw new Error("Выберите запись для удаления");

    await handbooksApi.delete(handbookName, selectedRow[idFieldName]);
    setRowSelection({});
    // После удаления последней записи страницы возвращаемся на предыдущую.
    if (response.data.length === 1 && pagination.pageIndex > 1) {
      setPagination((prev) => ({ ...prev, pageIndex: prev.pageIndex - 1 }));
    }
    response.refetch();
  };

  // Управление пагинацией
  const handlePreviousPage = () => {
    setPagination((prev) => ({ ...prev, pageIndex: Math.max(1, prev.pageIndex - 1) }));
  };

  const handleNextPage = () => {
    setPagination((prev) => ({ ...prev, pageIndex: prev.pageIndex + 1 }));
  };

  // При изменении текста в поисковой строке
  useEffect(() => {
    if (searchQuery === debouncedSearchQuery) return;

    const timer = setTimeout(() => {
      // Применяем и введённый текст, и пустую строку для сброса поиска.
      setDebouncedSearchQuery(searchQuery);
      setPagination((prev) => ({ ...prev, pageIndex: 1 }));
      setRowSelection({});
    }, 500); // ждём 500 мс после остановки ввода текста

    // Следующий символ отменяет предыдущий таймер
    return () => clearTimeout(timer);
  }, [searchQuery, debouncedSearchQuery]);

  return (
    <div className="handbook-manager">
      <div className="handbook-manager__toolbar">
        <Button btnRefName="exceptedButton" onClick={() => setFormModalMode("create")}>
          Создать
        </Button>
        <Button
          variant="secondary"
          btnRefName="exceptedButton btn--edit"
          disabled={!selectedRow}
          onClick={() => setFormModalMode("update")}
        >
          Изменить
        </Button>
        <Button
          btnRefName="exceptedButton"
          variant="danger"
          disabled={!selectedRow}
          onClick={() => {
            setIsModalDeleteOpen(true);
          }}
        >
          Удалить
        </Button>
        <Input placeholder="Поиск..." value={searchQuery} onChange={(event) => setSearchQuery(event.target.value)} />
      </div>
      {response.error && <p role="alert">Не удалось загрузить таблицу: {response.error.message}</p>}
      <HandbookTable
        handbookName={handbookName}
        response={response}
        rowSelection={rowSelection}
        onRowSelectionChange={setRowSelection}
      />
      <nav className="handbook-manager__pagination" aria-label="Страницы справочника">
        <Button
          variant="secondary"
          btnRefName="handbook-manager__page-arrow"
          onClick={handlePreviousPage}
          disabled={pagination.pageIndex === 1 || response.isLoading}
          aria-label="Предыдущая страница"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="m14 7-5 5 5 5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Button>
        <span className="handbook-manager__page-status" aria-live="polite" aria-atomic="true">
          Страница{" "}
          <span className="handbook-manager__page-current" aria-current="page">
            {pagination.pageIndex}
          </span>
        </span>
        <Button
          variant="secondary"
          btnRefName="handbook-manager__page-arrow"
          onClick={handleNextPage}
          disabled={response.isLoading || Boolean(response.error) || !response.data?.length}
          aria-label="Следующая страница"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <path d="m10 7 5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </Button>
      </nav>

      {/* Окно формы создания/редактирования записи */}
      <HandbookFormModal
        key={formModalMode + (selectedRowId ?? "")}
        isOpen={formModalMode !== null}
        onClose={() => setFormModalMode(null)}
        onSubmit={formModalMode === "update" ? handleUpdate : handleCreate}
        handbookName={handbookName}
        mode={formModalMode ?? "create"}
        data={formModalMode === "update" ? selectedRow : null}
        title={formModalMode === "update" ? "Изменение записи" : "Создание записи"}
      />

      {/* Окно, вызываемое при удалении */}
      <ConfirmModal
        isOpen={isModalDeleteOpen}
        onClose={() => setIsModalDeleteOpen(false)}
        onConfirm={handleDelete}
        title="Подтвердите удаление"
      >
        Вы уверены, что хотите удалить выбранную запись?
      </ConfirmModal>
    </div>
  );
}
