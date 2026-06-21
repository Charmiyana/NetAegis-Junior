import mongoose, { Document, Model } from 'mongoose';
export interface IChatMessage {
    role: 'user' | 'assistant';
    content: string;
    timestamp: Date;
}
export interface IConversation extends Document {
    user: mongoose.Types.ObjectId;
    messages: IChatMessage[];
    topic: string;
    isActive: boolean;
    createdAt: Date;
    updatedAt: Date;
}
declare const Conversation: Model<IConversation>;
export default Conversation;
//# sourceMappingURL=Conversation.d.ts.map