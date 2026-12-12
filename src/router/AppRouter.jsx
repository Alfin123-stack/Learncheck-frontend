import React from "react";
import { Routes, Route, useLocation } from "react-router-dom";

import StartPage from "../pages/StartPage";
import QuizPage from "../pages/QuizPage";
import CompletionPage from "../pages/CompletionPage";
import ReviewPage from "../pages/ReviewPage";
import HistoryPage from "../pages/HistoryPage";
import HistoryDetailPage from "../pages/HistoryDetailPage";
import NotFoundPage from "../pages/NotFoundPage";
import HomePage from "../pages/site/HomePage";
import CoursePage from "../pages/site/CoursePage";
import MaterialPage from "../pages/site/MaterialPage";
import NotesPage from "../pages/site/NotesPage";
import EmbedRedirect from "../pages/site/EmbedRedirect";
import useLmsParams from "../hooks/useLmsParams";
import { STANDALONE } from "../utils/config";

import Layout from "../components/Layout";
import ErrorBoundary from "../components/ErrorBoundary";
import RequireLmsParams from "../components/RequireLmsParams";

const guarded = (page) => <RequireLmsParams>{page}</RequireLmsParams>;

// "/" = awal kuis bila ada ?tutorial=, selain itu daftar kelas (mode mandiri).
function Root() {
  const { tutorialId } = useLmsParams();
  if (STANDALONE && tutorialId === null) return <HomePage />;
  return guarded(<StartPage />);
}

export default function AppRouter() {
  const location = useLocation();

  return (
    <Layout>
      <ErrorBoundary key={location.pathname}>
        <Routes location={location}>
          <Route path="/" element={<Root />} />
          {STANDALONE && (
            <>
              <Route path="/kelas/:kelas" element={<CoursePage />} />
              <Route path="/kelas/:kelas/:materi" element={<MaterialPage />} />
              <Route path="/catatan" element={<NotesPage />} />
              <Route path="/embed/:materi" element={<EmbedRedirect />} />
            </>
          )}
          <Route path="/quiz/:level" element={guarded(<QuizPage />)} />
          <Route path="/completion/:level" element={guarded(<CompletionPage />)} />
          <Route path="/review/:level" element={guarded(<ReviewPage />)} />
          <Route path="/history" element={guarded(<HistoryPage />)} />
          <Route path="/history/:id" element={guarded(<HistoryDetailPage />)} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </ErrorBoundary>
    </Layout>
  );
}
