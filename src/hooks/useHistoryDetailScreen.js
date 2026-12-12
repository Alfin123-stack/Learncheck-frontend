import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import { getQuizHistory } from "../store/quiz/thunks/quizCacheThunks";
import { calcScorePercentage, getDetailHistory } from "../utils/helper";
import useLmsParams from "./useLmsParams";

export default function useHistoryDetailScreen() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const { tutorialId, userId } = useLmsParams();

  const { list = [], loading } = useSelector((state) => state.quiz.history);
  const [requested, setRequested] = useState(false);

  useEffect(() => {
    if (list.length) {
      setRequested(true);
      return;
    }

    dispatch(getQuizHistory({ userId, tutorialId }))
      .unwrap()
      .catch(() => {})
      .finally(() => setRequested(true));
  }, [dispatch, list.length, userId, tutorialId]);

  const item = useMemo(() => getDetailHistory(list, id), [list, id]);
  const percentage = item ? calcScorePercentage(item.score) : 0;

  return {
    loading: loading || (!requested && !list.length),
    item,
    percentage,
  };
}
