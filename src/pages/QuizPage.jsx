import React from "react";

import QuizScreen from "../components/screens/QuizScreen";
import LoadingView from "../components/views/LoadingView";
import Button from "../components/ui/Button";
import StatePanel from "../components/ui/StatePanel";
import { useQuizEngine } from "../hooks/useQuizEngine";
import { lmsQuery } from "../utils/lms";

export default function QuizPage() {
  const {
    quizData,
    tutorial,
    userAnswers,
    firstAnswers,
    timeLeft,
    timerEnabled,
    currentQuestion,
    submittedState,
    handleAnswer,
    handleSubmit,
    handleNext,
    handleFinish,
    handleResetQuestion,
    handleRestart,
    handleRequestHint,
    retryLoad,
    tutorialId,
    userId,
    isLoading,
    error,
    navigate,
  } = useQuizEngine();

  const home = () => navigate(`/?${lmsQuery(tutorialId, userId)}`);

  if (isLoading) {
    return (
      <LoadingView title="Menyiapkan soal">
        Soal dibuat dari materi yang baru kamu baca. Biasanya butuh beberapa detik.
      </LoadingView>
    );
  }

  if (!quizData || quizData.length === 0) {
    return (
      <StatePanel
        title="Soal belum bisa dimuat"
        actions={
          <>
            <Button onClick={retryLoad}>Coba lagi</Button>
            <Button variant="secondary" onClick={home}>
              Kembali
            </Button>
          </>
        }>
        {error?.message || "Soal tidak tersedia."} Coba lagi beberapa saat.
      </StatePanel>
    );
  }

  return (
    <QuizScreen
      data={{
        quizData,
        tutorial,
        userAnswers,
        firstAnswers,
        timeLeft,
        timerEnabled,
        currentQuestion,
        submittedState,
      }}
      onAnswer={handleAnswer}
      onSubmit={handleSubmit}
      onNext={handleNext}
      onFinish={handleFinish}
      onResetQuestion={handleResetQuestion}
      onRestart={handleRestart}
      onHint={handleRequestHint}
    />
  );
}
