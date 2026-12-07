import React from 'react'

interface ModalProps {
  open: boolean
  message: string
  onClose: () => void
}

const Modal: React.FC<ModalProps> = ({ open, message, onClose }) => {
  if (!open) return null
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div style={{ fontSize: 42, marginBottom: 10 }}>🌿</div>
        <h3>{message}</h3>
        <button className="btn" style={{ marginTop: 18 }} onClick={onClose}>
          Okay
        </button>
      </div>
    </div>
  )
}

export default Modal
