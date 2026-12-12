import Modal from "./modal/modal";

export default function ConfirmationModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  confirmText = "Confirmer",
  confirming = false,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      <p className="confirmation-message">{message}</p>
      <div className="confirmation-actions">
        <button type="button" className="secondary-button" onClick={onClose} disabled={confirming} > Annuler </button>
       <button type="button" className="primary-button" onClick={onConfirm} disabled={confirming} >
          {confirming ? "Veuillez patienter..." : confirmText}
        </button>
      </div>
    </Modal>
  );
}
