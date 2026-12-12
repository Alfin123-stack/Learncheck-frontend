import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

import HistoryView from "../views/HistoryView";
import useHistoryScreen from "../../hooks/useHistoryScreen";
import useLmsParams from "../../hooks/useLmsParams";
import {
  calcScorePercentage,
  difficultyMap,
  formatShortTimestamp,
} from "../../utils/helper";
import { lmsQuery } from "../../utils/lms";
import { scoreQuestion } from "../../utils/scoring";
import { verdictOf } from "../../utils/verdict";

export default function HistoryScreen() {
  const navigate = useNavigate();
  const { tutorialId, userId } = useLmsParams();
  const h = useHistoryScreen(tutorialId, userId);
  const [deleting, setDeleting] = useState(false);

  const query = lmsQuery(tutorialId, userId);

  const items = h.paginatedHistory.map((item) => ({
    id: item.id,
    percentage: calcScorePercentage(item.score),
    levelName: difficultyMap[item.level] || "-",
    dateLabel: formatShortTimestamp(item.timestamp || item.createdAt),
    rail: (item.quizData || []).map((q, i) =>
      verdictOf(scoreQuestion(q, item.userAnswers?.[i] || []))
    ),
  }));

  const confirmDelete = async () => {
    setDeleting(true);
    await h.handleDeleteAll();
    setDeleting(false);
  };

  return (
    <HistoryView
      loading={h.loading}
      items={items}
      page={h.page}
      totalPages={h.totalPages}
      confirmOpen={h.showConfirm}
      deleting={deleting}
      onOpen={(id) => navigate(`/history/${id}?${query}`)}
      onPrev={h.prevPage}
      onNext={h.nextPage}
      onBack={() => navigate(`/?${query}`)}
      onStart={() => navigate(`/?${query}`)}
      onAskDelete={() => h.setShowConfirm(true)}
      onConfirmDelete={confirmDelete}
      onCancelDelete={() => h.setShowConfirm(false)}
    />
  );
}
