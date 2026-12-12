import React from "react";
import PropTypes from "prop-types";
import Button from "../ui/Button";
import Rail from "../ui/Rail";
import ConfirmDialog from "../ui/ConfirmDialog";
import LoadingView from "./LoadingView";

export default function HistoryView({
  loading,
  items,
  page,
  totalPages,
  confirmOpen,
  deleting,
  onOpen,
  onPrev,
  onNext,
  onBack,
  onStart,
  onAskDelete,
  onConfirmDelete,
  onCancelDelete,
}) {
  if (loading) {
    return (
      <LoadingView title="Memuat riwayat">
        Sebentar, kami sedang mengambil percobaan kuismu.
      </LoadingView>
    );
  }

  return (
    <div className="stack">
      <header className="page-head">
        <Button variant="quiet" icon="arrowLeft" onClick={onBack}>
          Kembali
        </Button>
        <div className="page-head__row">
          <h1 style={{ marginTop: "0.5rem" }}>Riwayat kuis</h1>
          {items.length > 0 && (
            <Button variant="secondary" icon="trash" onClick={onAskDelete}>
              Hapus riwayat
            </Button>
          )}
        </div>
        <p className="page-head__sub">
          Percobaan kuismu pada materi ini. Pilih salah satu untuk meninjau jawabanmu.
        </p>
      </header>

      {items.length === 0 ? (
        <div>
          <p className="panel__text" style={{ marginTop: 0 }}>
            Belum ada percobaan. Selesaikan satu kuis, lalu hasilnya muncul di sini.
          </p>
          <Button iconAfter="arrowRight" onClick={onStart}>
            Mulai kuis
          </Button>
        </div>
      ) : (
        <>
          <ol className="hist">
            {items.map((item) => (
              <li key={item.id}>
                <button type="button" className="hist__row" onClick={() => onOpen(item.id)}>
                  <span className="hist__score">
                    {item.percentage}
                    <small> / 100</small>
                  </span>
                  <span>
                    <span className="hist__level">Level {item.levelName}</span>
                    <br />
                    <span className="hist__date">{item.dateLabel}</span>
                  </span>
                  <span className="hist__rail">
                    <Rail states={item.rail} size="sm" />
                  </span>
                </button>
              </li>
            ))}
          </ol>

          {totalPages > 1 && (
            <nav className="pager" aria-label="Halaman riwayat">
              <Button variant="secondary" onClick={onPrev} disabled={page <= 1}>
                Sebelumnya
              </Button>
              <span>
                Halaman {page} dari {totalPages}
              </span>
              <Button variant="secondary" onClick={onNext} disabled={page >= totalPages}>
                Berikutnya
              </Button>
            </nav>
          )}
        </>
      )}

      <ConfirmDialog
        open={confirmOpen}
        title="Hapus riwayat materi ini?"
        confirmLabel="Hapus riwayat"
        busy={deleting}
        onConfirm={onConfirmDelete}
        onCancel={onCancelDelete}>
        Semua percobaanmu pada materi ini akan dihapus. Riwayat materi lain tidak
        ikut terhapus. Tindakan ini tidak bisa dibatalkan.
      </ConfirmDialog>
    </div>
  );
}

HistoryView.propTypes = {
  loading: PropTypes.bool,
  items: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.number, PropTypes.string]).isRequired,
      percentage: PropTypes.number.isRequired,
      levelName: PropTypes.string.isRequired,
      dateLabel: PropTypes.string.isRequired,
      rail: PropTypes.arrayOf(PropTypes.string).isRequired,
    })
  ).isRequired,
  page: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  confirmOpen: PropTypes.bool.isRequired,
  deleting: PropTypes.bool,
  onOpen: PropTypes.func.isRequired,
  onPrev: PropTypes.func.isRequired,
  onNext: PropTypes.func.isRequired,
  onBack: PropTypes.func.isRequired,
  onStart: PropTypes.func.isRequired,
  onAskDelete: PropTypes.func.isRequired,
  onConfirmDelete: PropTypes.func.isRequired,
  onCancelDelete: PropTypes.func.isRequired,
};
