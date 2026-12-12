import React from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";

import AppRouter from "./router/AppRouter";
import store, { persistor } from "./store/store";
import { fetchUserPreferences } from "./store/settings/settingsThunks";
import { parseLmsParams } from "./utils/lms";
import { STANDALONE } from "./utils/config";
import { applyFontSizeToHtml, applyThemeToHtml } from "./store/settings/settingsUtils";

function LoadUserPreferences() {
  const dispatch = useDispatch();
  const location = useLocation();

  useEffect(() => {
    const { userId } = parseLmsParams(location.search);

    // Mode mandiri: tampilan diatur dari panel di situs, bukan dari LMS.
    if (!STANDALONE && userId) {
      dispatch(fetchUserPreferences(userId));
    }
  }, [dispatch, location.search]);

  return null;
}

// Menerapkan tema dan ukuran teks tersimpan saat aplikasi dimuat. Sebelumnya hanya
// preferensi dari LMS yang menerapkannya, sehingga pilihan di mode mandiri hilang saat reload.
function ApplyAppearance() {
  const theme = useSelector((s) => s.settings.theme);
  const fontSize = useSelector((s) => s.settings.fontSize);

  useEffect(() => {
    applyThemeToHtml(theme);
    applyFontSizeToHtml(fontSize);
  }, [theme, fontSize]);

  return null;
}

export default function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <ApplyAppearance />
        <LoadUserPreferences />

        <AppRouter />
      </PersistGate>
    </Provider>
  );
}
