import React from "react";
import PropTypes from "prop-types";
import Button from "./ui/Button";
import StatePanel from "./ui/StatePanel";

/** Menangkap galat render agar layar tidak kosong. Direset saat rute berganti (lewat `key`). */
export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("UI error:", error, info?.componentStack);
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <StatePanel
        title="Ada yang tidak berjalan semestinya"
        detail={import.meta.env.DEV ? String(error?.message || error) : undefined}
        actions={
          <Button onClick={() => window.location.reload()}>Muat ulang halaman</Button>
        }>
        Halaman ini gagal ditampilkan. Muat ulang untuk mencoba lagi; progresmu yang
        sudah tersimpan tidak hilang.
      </StatePanel>
    );
  }
}

ErrorBoundary.propTypes = {
  children: PropTypes.node.isRequired,
};
