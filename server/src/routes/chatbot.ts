import { Router, Request, Response, NextFunction } from 'express';
import { authenticate } from '../middleware/auth.js';
import Conversation from '../models/Conversation.js';
import { env } from '../config/environment.js';

const SAFETY_RESPONSES: Record<string, string> = {
  cyberbullying: "Cyberbullying is when someone uses technology — like phones, computers, or social media — to harass, threaten, or embarrass another person. It can include mean messages, spreading rumors online, or sharing embarrassing photos without permission.\n\n**What you can do:**\n• Don't respond to the bully — it often makes things worse\n• Save evidence (screenshots) of the bullying\n• Block the person on all platforms\n• Tell a trusted adult — a parent, teacher, or school counselor\n• Remember: it's NOT your fault\n\nYou are never alone. There are people who care about you and want to help! 💙",
  grooming: "Online grooming is when an adult builds a relationship with a young person online with the intention of exploiting or harming them. Groomers often:\n\n• Pretend to be younger than they are\n• Give lots of compliments and attention\n• Ask you to keep your conversations secret\n• Try to isolate you from friends and family\n• Ask for personal photos or information\n\n**Red flags to watch for:**\n🚩 Someone asking you not to tell your parents about them\n🚩 Requests for photos, especially private ones\n🚩 Wanting to move conversations to private platforms\n🚩 Asking personal questions about your location or schedule\n\n**What to do:** Tell a trusted adult immediately. You won't get in trouble! 🛡️",
  phishing: "Phishing is when someone tries to trick you into giving them your personal information — like passwords, credit card numbers, or other private details.\n\n**How to spot phishing:**\n• Messages creating urgency: \"Act NOW or your account will be deleted!\"\n• Suspicious links that don't match the real website\n• Emails from addresses that look almost right but aren't\n• Requests for passwords — real companies NEVER ask for your password\n\n**Stay safe:**\n✅ Never click suspicious links\n✅ Check the sender's email address carefully\n✅ When in doubt, go directly to the website by typing the address\n✅ Use strong, unique passwords for each account\n✅ Enable two-factor authentication",
  privacy: "Your personal information is valuable — protect it like treasure! 🔒\n\n**Information to NEVER share online:**\n• Your full name, address, or phone number\n• School name or location\n• Passwords or account details\n• Photos that show your location\n• Daily routine or schedule\n\n**Smart privacy habits:**\n✅ Use privacy settings on all social media\n✅ Think before you post — once it's online, it's hard to remove\n✅ Don't accept friend requests from strangers\n✅ Use different usernames on different platforms\n✅ Regularly check your privacy settings",
  default: "I'm NetAegis Junior's AI Safety Assistant! I'm here to help you learn about staying safe online. 🛡️\n\nHere are some topics I can help with:\n\n📱 **Cyberbullying** — What it is and how to handle it\n👤 **Online Grooming** — Recognizing and avoiding predators\n🎣 **Phishing & Scams** — Spotting fake messages and websites\n🔒 **Privacy** — Protecting your personal information\n💪 **Digital Wellness** — Healthy technology habits\n🆘 **Getting Help** — Who to talk to when you need support\n\nJust ask me anything about online safety, and I'll do my best to help! Remember, there's no silly question when it comes to your safety."
};

const router = Router();

/** POST /api/chatbot/message */
router.post('/message', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { message, conversationId } = req.body;
    if (!message) { res.status(400).json({ success: false, error: { message: 'Message is required', code: 'MISSING_MESSAGE', statusCode: 400 } }); return; }

    let conversation;
    if (conversationId) {
      conversation = await Conversation.findById(conversationId);
    }
    if (!conversation) {
      conversation = await Conversation.create({ user: (req as any).user.id, messages: [], topic: 'safety', isActive: true });
    }

    conversation.messages.push({ role: 'user', content: message, timestamp: new Date() });

    let response: string;
    if (env.hasOpenAI) {
      try {
        const { default: OpenAI } = await import('openai');
        const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });
        const completion = await openai.chat.completions.create({
          model: 'gpt-4o-mini',
          messages: [
            { role: 'system', content: 'You are NetAegis Junior AI Safety Assistant, a friendly and supportive chatbot designed to teach children and teenagers about online safety. Use simple language, emojis, and encouraging tone. Never provide harmful information. Always encourage users to talk to trusted adults about safety concerns. Keep responses concise but helpful.' },
            ...conversation.messages.slice(-10).map((m: any) => ({ role: m.role as 'user' | 'assistant', content: m.content })),
          ],
          max_tokens: 500,
          temperature: 0.7,
        });
        response = completion.choices[0]?.message?.content || SAFETY_RESPONSES.default;
      } catch { response = getSmartResponse(message); }
    } else {
      response = getSmartResponse(message);
    }

    conversation.messages.push({ role: 'assistant', content: response, timestamp: new Date() });
    await conversation.save();

    res.json({ success: true, data: { response, conversationId: conversation._id } });
  } catch (error) { next(error); }
});

/** GET /api/chatbot/history */
router.get('/history', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const conversations = await Conversation.find({ user: (req as any).user.id, isActive: true }).sort({ updatedAt: -1 }).limit(10);
    res.json({ success: true, data: conversations });
  } catch (error) { next(error); }
});

/** DELETE /api/chatbot/history */
router.delete('/history', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    await Conversation.updateMany({ user: (req as any).user.id }, { isActive: false });
    res.json({ success: true, data: { message: 'Chat history cleared' } });
  } catch (error) { next(error); }
});

function getSmartResponse(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes('bully') || lower.includes('mean') || lower.includes('harass')) return SAFETY_RESPONSES.cyberbullying;
  if (lower.includes('groom') || lower.includes('stranger') || lower.includes('secret') || lower.includes('older person')) return SAFETY_RESPONSES.grooming;
  if (lower.includes('phish') || lower.includes('scam') || lower.includes('fake') || lower.includes('link') || lower.includes('hack')) return SAFETY_RESPONSES.phishing;
  if (lower.includes('privacy') || lower.includes('personal') || lower.includes('information') || lower.includes('share')) return SAFETY_RESPONSES.privacy;
  return SAFETY_RESPONSES.default;
}

export default router;
