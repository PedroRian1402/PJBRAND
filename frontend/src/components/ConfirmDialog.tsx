type ConfirmDialogProps = {
    title: string
    message: string
    confirmText?: string
    cancelText?: string
    variant?: 'danger' | 'success' | 'warning'
    loading?: boolean
    onConfirm: () => void
    onCancel: () => void
}

function ConfirmDialog({
    title,
    message,
    confirmText = 'Confirmar',
    cancelText = 'Cancelar',
    variant = 'danger',
    loading = false,
    onConfirm,
    onCancel,
}: ConfirmDialogProps) {
    return (
        <div
            className="modal d-block"
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirmDialogTitle"
            style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
        >
            <div className="modal-dialog modal-dialog-centered">
                <div className="modal-content border-0 shadow">
                    <div className="modal-header">
                        <h2
                            className="modal-title fs-5"
                            id="confirmDialogTitle"
                        >
                            {title}
                        </h2>

                        <button
                            type="button"
                            className="btn-close"
                            aria-label="Fechar"
                            onClick={onCancel}
                            disabled={loading}
                        />
                    </div>

                    <div className="modal-body">
                        <p className="mb-0">{message}</p>
                    </div>

                    <div className="modal-footer">
                        <button
                            type="button"
                            className="btn btn-outline-secondary"
                            onClick={onCancel}
                            disabled={loading}
                        >
                            {cancelText}
                        </button>

                        <button
                            type="button"
                            className={`btn btn-${variant}`}
                            onClick={onConfirm}
                            disabled={loading}
                        >
                            {loading ? 'A processar...' : confirmText}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ConfirmDialog
