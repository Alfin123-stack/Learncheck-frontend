import React from "react";
import { useNavigate } from "react-router-dom";

import ReviewView from "../views/ReviewView";
import LoadingView from "../views/LoadingView";
import Button from "../ui/Button";
import StatePanel from "../ui/StatePanel";
import useHistoryDetailScreen from "../../hooks/useHistoryDetailScreen";
import useLmsParams from "../../hooks/useLmsParams";
import { difficultyMap, formatShortTimestamp } from "../../utils/helper";
import { lmsQuery } from "../../utils/lms";

export default function HistoryDetailScreen() {
  const navigate = useNavigate();
  const { tutorialId, userId } = useLmsParams();
  const { loading, item, percentage } = useHistoryDetailScreen();

  const back = () => navigate(`/history?${lmsQuery(tutorialId, userId)}`);

  if (loading) {
    return <LoadingView title="Memuat percobaan">Sebentar, kami sedang mengambil jawabanmu.</LoadingView>;
  }

  if (!item) {
    return (
      <StatePanel
        title="Percobaan tidak ditemukan"
        actions={<Button onClick={back}>Kembali ke riwayat</Button>}>
        Mungkin riwayat ini sudah dihapus.
      </StatePanel>
    );
  }

  const items = (item.quizData || []).map((data, i) => ({
    data,
    userAnswer: item.userAnswers?.[i] || [],
  }));

  return (
    <ReviewView
      title="Detail percobaan"
      subtitle={`${formatShortTimestamp(item.timestamp || item.createdAt)} · Level ${difficultyMap[item.level] || "-"} · skor ${percentage}`}
      items={items}
      backLabel="Kembali ke riwayat"
      onBack={back}
    />
  );
}
