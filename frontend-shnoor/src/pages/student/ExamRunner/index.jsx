import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { auth } from "../../../auth/firebase";
import ExamRunnerView from "./view.jsx";
import api from "../../../api/axios";
import { onAuthStateChanged } from "firebase/auth";
import useExamSecurity from "../../../hooks/useExamSecurity";


const ExamRunner = () => {
  const { examId } = useParams();
  const navigate = useNavigate();

  const [exam, setExam] = useState(null);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);

  // New state for drift-proof timer
  const [startTime, setStartTime] = useState(null);
  const [isExamLocked, setIsExamLocked] = useState(false);

  /* =========================
     LOAD EXAM FROM BACKEND
  ========================= */

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (!user) {
        navigate("/login");
        return;
      }

      try {
        const token = await user.getIdToken();

        const res = await api.get(
          `/api/student/exams/${examId}`,
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        const examData = res.data;
        setExam(examData);

        // Timer Logic Initialization
        if (examData.duration > 0) {
          // 1. Try to get start time from backend (not currently available, but ready for future)
          // 2. Fallback to localStorage
          const storageKey = `exam_start_${examId}_${user.uid}`;
          const storedStart = localStorage.getItem(storageKey);

          let effectiveStart;
          if (examData.started_at) {
            effectiveStart = new Date(examData.started_at).getTime();
          } else if (storedStart) {
            effectiveStart = parseInt(storedStart, 10);
          } else {
            effectiveStart = Date.now();
            localStorage.setItem(storageKey, effectiveStart.toString());
          }

          setStartTime(effectiveStart);

          // Initial calculation for immediate UI feedback
          const durationMs = examData.duration * 60 * 1000;
          const targetEndTime = effectiveStart + durationMs;
          const secondsRemaining = Math.floor((targetEndTime - Date.now()) / 1000);

          setTimeLeft(Math.max(0, secondsRemaining));
        }

      } catch (err) {
        console.error("Failed to load exam:", err);

        const status = err.response?.status;

        if (status === 403) {
          alert("You are not enrolled in this exam.");
          navigate("/student/exams");
        } else if (status === 404) {
          alert("Exam not found.");
          navigate("/student/exams");
        } else {
          alert("Unable to load exam.");
          navigate(-1);
        }
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [examId, navigate]);

  /* =========================
     DRIFT-PROOF TIMER
  ========================= */
  useEffect(() => {
    if (!exam || isSubmitted || exam.duration === 0 || !startTime || isExamLocked) return;

    const durationMs = exam.duration * 60 * 1000;
    const targetEndTime = startTime + durationMs;

    const timer = setInterval(() => {
      const now = Date.now();
      const secondsRemaining = Math.floor((targetEndTime - now) / 1000);

      if (secondsRemaining <= 0) {
        setTimeLeft(0);
        setIsExamLocked(true); // Lock the exam locally
        clearInterval(timer);
        handleSubmit(); // Trigger auto-submit
      } else {
        setTimeLeft(secondsRemaining);
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [exam, startTime, isSubmitted, isExamLocked]);

  const formatTime = (seconds) => {
    if (seconds < 0) seconds = 0;
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;

    if (h > 0) {
      return `${h}:${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
    }
    return `${m}:${s < 10 ? "0" : ""}${s}`;
  };

  /* =========================
     ANSWER HANDLING
     (KEYED BY QUESTION_ID)
  ========================= */
  const handleAnswer = (questionId, value) => {
    if (isExamLocked || isSubmitted) return; // Prevent answers if locked
    setAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  /* =========================
     SUBMIT EXAM (BACKEND)
  ========================= */
  const handleSubmit = async () => {
    try {
      if (isSubmitted) return;

      const token = await auth.currentUser.getIdToken(true);

      const res = await api.post(
        `/api/exam/${examId}/submit`,
        { answers },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      setResult(res.data);
      setIsSubmitted(true);

      // Cleanup local storage on successful submit
      const storageKey = `exam_start_${examId}_${auth.currentUser.uid}`;
      localStorage.removeItem(storageKey);

    } catch (err) {
      console.error("Exam submission failed:", err);
      // If it failed because already submitted, assume success state locally to prevent retries
      if (err.response?.status === 400 && err.response?.data?.message === "Exam already submitted") {
        setIsSubmitted(true);
      }
    }
  };

  /* =========================
     EXAM SECURITY HOOK
  ========================= */
  // Only enable security if exam is loaded and NOT submitted and NOT practice
  const { securityHandlers, triggerFullscreen } = useExamSecurity(handleSubmit);


  return (
    <ExamRunnerView
      loading={loading}
      exam={exam}
      currentQIndex={currentQIndex}
      setCurrentQIndex={setCurrentQIndex}
      answers={answers}
      handleAnswer={handleAnswer}
      timeLeft={timeLeft}
      isSubmitted={isSubmitted}
      result={result}
      handleSubmit={handleSubmit}
      formatTime={formatTime}
      navigate={navigate}
      securityHandlers={securityHandlers}
      triggerFullscreen={triggerFullscreen}
      isExamLocked={isExamLocked}
    />
  );
};

export default ExamRunner;
