import mongoose, { Document, Model } from 'mongoose';
export interface IQuizQuestion {
    question: string;
    options: string[];
    correctAnswer: number;
    userAnswer: number | null;
    explanation: string;
}
export interface IQuiz extends Document {
    user: mongoose.Types.ObjectId;
    difficulty: 'easy' | 'medium' | 'hard';
    questions: IQuizQuestion[];
    score: number;
    totalQuestions: number;
    correctAnswers: number;
    badgesEarned: string[];
    completedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
}
declare const Quiz: Model<IQuiz>;
export default Quiz;
//# sourceMappingURL=Quiz.d.ts.map