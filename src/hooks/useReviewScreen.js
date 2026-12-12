import { useMemo } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useSelector } from "react-redux";

import { lmsQuery } from "../utils/lms";
import useLmsParams from "./useLmsParams";

export default function useReviewScreen() {
  const navigate = useNavigate();
  const { level } = useParams();
  const { tutorialId, userId } = useLmsParams();

  const currentLevel = Number(level);

  const { quizData, userAnswers, score } = useSelector((state) => state.quiz);

  const handleBackToResult = () => {
    navigate(`/completion/${currentLevel}?${lmsQuery(tutorialId, userId)}`, {
      replace: true,
    });
  };

  const isEmpty = useMemo(() => !quizData || quizData.length === 0, [quizData]);

  return {
    quizData,
    userAnswers,
    score,
    tutorialId,
    userId,
    currentLevel,
    handleBackToResult,
    isEmpty,
  };
}
