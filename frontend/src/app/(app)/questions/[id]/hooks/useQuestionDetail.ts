import { useEffect, useCallback } from 'react';
import { useQuestionDetailStore } from '@/store/questionDetailStore';

export function useQuestionDetail(questionId: string) {
  const {
    question,
    answers,
    loading,
    error,
    fetchQuestionDetail,
    voteQuestion,
    voteAnswer,
    postAnswer,
    deleteAnswer,
    acceptAnswer,
  } = useQuestionDetailStore();

  useEffect(() => {
    if (questionId) {
      fetchQuestionDetail(questionId);
    }
  }, [questionId, fetchQuestionDetail]);

  const handleVoteQuestion = useCallback((value: number) => {
    voteQuestion(questionId, value);
  }, [questionId, voteQuestion]);

  const handleVoteAnswer = useCallback((answerId: string, value: number) => {
    voteAnswer(answerId, value);
  }, [voteAnswer]);

  const handlePostAnswer = useCallback(async (content: string) => {
    await postAnswer(content, questionId);
  }, [questionId, postAnswer]);

  const handleDeleteAnswer = useCallback(async (answerId: string) => {
    await deleteAnswer(answerId);
  }, [deleteAnswer]);

  const handleAcceptAnswer = useCallback(async (answerId: string, isAccepted: boolean) => {
    await acceptAnswer(answerId, isAccepted);
  }, [acceptAnswer]);

  return {
    question,
    answers,
    loading,
    error,
    handleVoteQuestion,
    handleVoteAnswer,
    handlePostAnswer,
    handleDeleteAnswer,
    handleAcceptAnswer,
    refetch: () => fetchQuestionDetail(questionId),
  };
}
