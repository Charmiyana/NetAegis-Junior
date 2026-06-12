import mongoose, { Schema, Document, Model } from 'mongoose';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

export interface IQuizQuestion {
  question: string;
  options: string[];
  correctAnswer: number; // index into options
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

/* ------------------------------------------------------------------ */
/*  Schema                                                             */
/* ------------------------------------------------------------------ */

const QuizQuestionSchema = new Schema<IQuizQuestion>(
  {
    question: { type: String, required: true },
    options: { type: [String], required: true },
    correctAnswer: { type: Number, required: true },
    userAnswer: { type: Number, default: null },
    explanation: { type: String, default: '' },
  },
  { _id: false },
);

const QuizSchema = new Schema<IQuiz>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'User reference is required'],
      index: true,
    },
    difficulty: {
      type: String,
      enum: ['easy', 'medium', 'hard'],
      required: [true, 'Difficulty is required'],
    },
    questions: { type: [QuizQuestionSchema], default: [] },
    score: { type: Number, default: 0, min: 0, max: 100 },
    totalQuestions: { type: Number, default: 0, min: 0 },
    correctAnswers: { type: Number, default: 0, min: 0 },
    badgesEarned: { type: [String], default: [] },
    completedAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      transform(_doc, ret) {
        delete ret.__v;
        return ret;
      },
    },
  },
);

/* ------------------------------------------------------------------ */
/*  Indexes                                                            */
/* ------------------------------------------------------------------ */

QuizSchema.index({ user: 1, createdAt: -1 });

/* ------------------------------------------------------------------ */
/*  Model                                                              */
/* ------------------------------------------------------------------ */

const Quiz: Model<IQuiz> = mongoose.model<IQuiz>('Quiz', QuizSchema);

export default Quiz;
