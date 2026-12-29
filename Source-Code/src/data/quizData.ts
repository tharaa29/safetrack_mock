export type QuizTopic =
  | 'Online Harassment'
  | 'Digital Safety'
  | 'Evidence Collection'
  | 'User Awareness';

export interface QuizQuestion {
  id: string;
  topic: QuizTopic;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export const QUIZ_TOPICS: QuizTopic[] = [
  'Online Harassment',
  'Digital Safety',
  'Evidence Collection',
  'User Awareness',
];

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q_ev_1',
    topic: 'Evidence Collection',
    question:
      'What makes a screenshot of an abusive message most reliable for documentation?',
    options: [
      'Cropping tightly around the abusive sentence only',
      'Showing the sender handle, timestamps, device clock, and surrounding context',
      'Adding bright red circles and text notes directly onto the only copy',
      'Applying a filter so the text looks higher contrast',
    ],
    correctIndex: 1,
    explanation:
      'Unedited full-screen captures keep handles, timestamps, and conversation context intact so reviewers can verify what happened clearly.',
  },
  {
    id: 'q_har_1',
    topic: 'Online Harassment',
    question:
      'Someone creates two new accounts to message you repeatedly after you blocked them. What does this represent?',
    options: [
      'A harmless technical glitch',
      'A deliberate pattern of unwanted online communication',
      'Normal social media engagement',
      'Something you must politely reply to each time',
    ],
    correctIndex: 1,
    explanation:
      'Bypassing a block with alternate accounts shows persistent, unwanted contact. Log each handle, URL, and date without engaging.',
  },
  {
    id: 'q_ds_1',
    topic: 'Digital Safety',
    question:
      'Which Instagram or Messenger control quietly reduces hostile interruptions while keeping messages visible for documentation?',
    options: [
      'Deleting your entire account right away',
      'Sharing your password with the sender',
      'Using Restrict or Mute',
      'Posting your phone number publicly',
    ],
    correctIndex: 2,
    explanation:
      'Restrict and Mute give you breathing room from notifications without deleting records or immediately tipping off the sender.',
  },
  {
    id: 'q_aw_1',
    topic: 'User Awareness',
    question: 'Which scenario is the clearest example of doxxing?',
    options: [
      'Disagreeing with a movie review in a public comment thread',
      'Publishing someone’s personal phone number and home address without consent',
      'Sending a polite follow-up email about a missed meeting',
      'Using a nickname inside a multiplayer game lobby',
    ],
    correctIndex: 1,
    explanation:
      'Doxxing is exposing private, identifying information online without permission to intimidate or create risk. Save the URL and request removal quickly.',
  },
  {
    id: 'q_ev_2',
    topic: 'Evidence Collection',
    question:
      'Why should you copy the direct profile or post URL instead of saving only a display name?',
    options: [
      'URLs are shorter to remember',
      'Display names and usernames can be renamed or edited quickly',
      'Platforms only accept display names in reports',
      'URLs automatically block the sender',
    ],
    correctIndex: 1,
    explanation:
      'A permanent URL links directly to the content or profile even if the sender changes their visible name later.',
  },
  {
    id: 'q_ds_2',
    topic: 'Digital Safety',
    question:
      'What is a helpful first step to protect an email account experiencing spoofing or harassment?',
    options: [
      'Delete the threatening email immediately and empty trash',
      'Move it to an evidence folder, save headers/PDF, and enable two-factor authentication',
      'Click every link inside the email to see where it leads',
      'Reply asking the sender to explain their IP address',
    ],
    correctIndex: 1,
    explanation:
      'Preserving original headers and a PDF protects routing details while 2FA and inbox filters keep your account calmer and more secure.',
  },
  {
    id: 'q_har_2',
    topic: 'Online Harassment',
    question:
      'A lookalike account copies your name and photo and messages your contacts for money. What type of incident is this?',
    options: [
      'Impersonation',
      'Safe networking',
      'Two-factor authentication',
      'Backup archiving',
    ],
    correctIndex: 0,
    explanation:
      'Impersonation misuses your identity to mislead others. Capture the fake profile URL and screenshots from affected contacts before reporting.',
  },
  {
    id: 'q_ev_3',
    topic: 'Evidence Collection',
    question:
      'How should you handle an original screenshot if you want to highlight a specific phrase for a presentation or summary?',
    options: [
      'Draw over the original and save over it',
      'Keep the original untouched and mark up a separate duplicate copy',
      'Delete the original after highlighting',
      'Retype the quote and discard the image',
    ],
    correctIndex: 1,
    explanation:
      'Leaving the original file untouched preserves its authenticity. Always annotate only a separate copy.',
  },
  {
    id: 'q_aw_2',
    topic: 'User Awareness',
    question:
      'If online harassment feels overwhelming, which statement is TRUE?',
    options: [
      'It only counts if it happens in person',
      'You are required to debate the sender until they apologize',
      'Online abuse causes real stress — taking breaks and leaning on a trusted circle is valid',
      'You should avoid writing down any dates until next year',
    ],
    correctIndex: 2,
    explanation:
      'Digital harassment is real and never your fault. Stepping back from notifications and sharing check-ins with a trusted contact supports your wellbeing.',
  },
  {
    id: 'q_ds_3',
    topic: 'Digital Safety',
    question:
      'In WhatsApp or dating apps, what is a smart habit before blocking or unmatching an abusive contact?',
    options: [
      'Save key screenshots or export the chat first (if safe to do so)',
      'Share your live location for 8 hours with them',
      'Turn off screen lock',
      'Wait for them to delete the conversation first',
    ],
    correctIndex: 0,
    explanation:
      'Unmatching or blocking can hide past messages on some platforms. Saving necessary details first keeps your timeline complete.',
  },
  {
    id: 'q_har_3',
    topic: 'Online Harassment',
    question:
      'During a gaming match, someone shouts insults and sends aggressive text messages afterward. Which identifier helps platform moderators fastest?',
    options: [
      'Only their temporary match nickname',
      'Their permanent User ID / gamertag plus the match date, time, and lobby ID',
      'Your own email password',
      'A guess about what city they live in',
    ],
    correctIndex: 1,
    explanation:
      'Editable nicknames change often, while permanent User IDs and match timestamps let moderation teams retrieve the exact logs quickly.',
  },
  {
    id: 'q_aw_3',
    topic: 'User Awareness',
    question:
      'When preparing a summary for HR, campus support, or an official reporting portal, what tone works best?',
    options: [
      'Angry insults about the sender’s personality',
      'Calm, factual notes with dates, channels, and exact descriptions',
      'Leaving out all dates so it stays shorter',
      'Posting the whole private thread publicly first',
    ],
    correctIndex: 1,
    explanation:
      'Objective, chronological descriptions help reviewers verify patterns quickly and take appropriate action without confusion.',
  },
];

export interface TopicScoreBreakdown {
  topic: QuizTopic;
  correct: number;
  incorrect: number;
  total: number;
  percent: number;
}

export interface QuizScoreResult {
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  totalCount: number;
  percent: number;
  headline: string;
  message: string;
  topicBreakdown: TopicScoreBreakdown[];
}

export function calculateQuizScore(
  questions: Array<Pick<QuizQuestion, 'id' | 'correctIndex'> & Partial<Pick<QuizQuestion, 'topic'>>>,
  answers: Record<string, number>
): QuizScoreResult {
  const totalCount = questions.length;
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;

  const topicMap = new Map<QuizTopic, { correct: number; incorrect: number; total: number }>();

  for (const q of questions) {
    const picked = answers[q.id];
    const isAnswered = picked !== undefined;
    const isCorrect = isAnswered && picked === q.correctIndex;

    if (!isAnswered) {
      unansweredCount += 1;
    } else if (isCorrect) {
      correctCount += 1;
    } else {
      incorrectCount += 1;
    }

    if (q.topic) {
      const entry = topicMap.get(q.topic) ?? { correct: 0, incorrect: 0, total: 0 };
      entry.total += 1;
      if (isCorrect) entry.correct += 1;
      else if (isAnswered) entry.incorrect += 1;
      topicMap.set(q.topic, entry);
    }
  }

  const percent = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  const topicBreakdown: TopicScoreBreakdown[] = Array.from(topicMap.entries()).map(
    ([topic, data]) => ({
      topic,
      correct: data.correct,
      incorrect: data.incorrect,
      total: data.total,
      percent: data.total > 0 ? Math.round((data.correct / data.total) * 100) : 0,
    })
  );

  let headline = 'Strong Start!';
  let message =
    'Every question builds confidence. Review the explanations below and try again anytime.';

  if (percent >= 90) {
    headline = 'Safety Champion!';
    message =
      'Outstanding awareness of online harassment, digital safety, and clear evidence preservation.';
  } else if (percent >= 70) {
    headline = 'Well Prepared!';
    message =
      'Great work — you have solid instincts for protecting your privacy and documenting incidents calmly.';
  } else if (percent >= 50) {
    headline = 'Good Progress!';
    message =
      'You know many key safety habits. A quick review of the explanations will sharpen the rest.';
  }

  return {
    correctCount,
    incorrectCount,
    unansweredCount,
    totalCount,
    percent,
    headline,
    message,
    topicBreakdown,
  };
}
