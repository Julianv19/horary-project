// =====================================================================
//  ConfirmDialog — diálogo de confirmación propio (reemplaza window.confirm,
//  que algunos navegadores suprimen y hace que las acciones "no funcionen").
// =====================================================================
export default function ConfirmDialog({
  open,
  title = 'Confirmar',
  message,
  confirmLabel = 'Eliminar',
  cancelLabel = 'Cancelar',
  onConfirm,
  onCancel,
}) {
  if (!open) return null;
  return (
    <div className="dialog-scrim" onClick={onCancel} role="presentation">
      <div className="dialog" role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()}>
        <h3 className="dialog__title">{title}</h3>
        {message && <p className="dialog__msg">{message}</p>}
        <div className="dialog__actions">
          <button className="btn btn--ghost" onClick={onCancel}>{cancelLabel}</button>
          <button className="btn btn--danger" onClick={onConfirm} autoFocus>{confirmLabel}</button>
        </div>
      </div>
    </div>
  );
}
