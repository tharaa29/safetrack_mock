import React, { useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppHeader } from '../../components/AppHeader';
import { PrimaryButton } from '../../components/PrimaryButton';
import { ScreenContainer } from '../../components/ScreenContainer';
import { SectionHeader } from '../../components/SectionHeader';
import { StatusBadge } from '../../components/StatusBadge';
import { SurfaceCard } from '../../components/SurfaceCard';
import { useTheme } from '../../context/ThemeContext';
import {
  calculateQuizScore,
  QUIZ_QUESTIONS,
  QUIZ_TOPICS,
} from '../../data/quizData';
import type { QuizTopic } from '../../data/quizData';
import type { RootStackParamList } from '../../navigation/types';
import { radius, spacing, typography } from '../../theme';

type Nav = NativeStackNavigationProp<RootStackParamList, 'Quiz'>;
type Phase = 'intro' | 'playing' | 'results';
type TopicFilter = 'All' | QuizTopic;

interface QuizStats {
  bestPercent: number;
  attempts: number;
  lastPercent: number | null;
}

const STATS_KEY = '@safetrace/quiz_stats_v1';

export function QuizScreen() {
  const navigation = useNavigation<Nav>();
  const { colors } = useTheme();

  const [phase, setPhase] = useState<Phase>('intro');
  const [selectedTopic, setSelectedTopic] = useState<TopicFilter>('All');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submittedIds, setSubmittedIds] = useState<Record<string, boolean>>({});
  const [stats, setStats] = useState<QuizStats>({
    bestPercent: 0,
    attempts: 0,
    lastPercent: null,
  });

  useEffect(() => {
    AsyncStorage.getItem(STATS_KEY)
      .then((raw) => {
        if (!raw) return;
        const parsed = JSON.parse(raw) as Partial<QuizStats>;
        setStats({
          bestPercent: typeof parsed.bestPercent === 'number' ? parsed.bestPercent : 0,
          attempts: typeof parsed.attempts === 'number' ? parsed.attempts : 0,
          lastPercent: typeof parsed.lastPercent === 'number' ? parsed.lastPercent : null,
        });
      })
      .catch(() => undefined);
  }, []);

  const activeQuestions = useMemo(
    () =>
      selectedTopic === 'All'
        ? QUIZ_QUESTIONS
        : QUIZ_QUESTIONS.filter((q) => q.topic === selectedTopic),
    [selectedTopic]
  );

  const currentQuestion = activeQuestions[currentIndex] ?? activeQuestions[0];
  const selectedAnswer = currentQuestion ? answers[currentQuestion.id] : undefined;
  const isSubmitted = currentQuestion ? Boolean(submittedIds[currentQuestion.id]) : false;

  const submittedCount = useMemo(
    () => activeQuestions.filter((q) => submittedIds[q.id]).length,
    [activeQuestions, submittedIds]
  );

  const liveCorrectCount = useMemo(
    () =>
      activeQuestions.filter(
        (q) => submittedIds[q.id] && answers[q.id] === q.correctIndex
      ).length,
    [activeQuestions, answers, submittedIds]
  );

  const result = useMemo(
    () => calculateQuizScore(activeQuestions, answers),
    [activeQuestions, answers]
  );

  const startQuiz = (topic: TopicFilter = selectedTopic) => {
    setSelectedTopic(topic);
    setCurrentIndex(0);
    setAnswers({});
    setSubmittedIds({});
    setPhase('playing');
  };

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion || isSubmitted) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));
  };

  const handleSubmitAnswer = () => {
    if (!currentQuestion || selectedAnswer === undefined || isSubmitted) return;
    setSubmittedIds((prev) => ({ ...prev, [currentQuestion.id]: true }));
  };

  const handleNext = () => {
    if (currentIndex < activeQuestions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      return;
    }

    const finalScore = calculateQuizScore(activeQuestions, answers);
    const nextStats: QuizStats = {
      bestPercent: Math.max(stats.bestPercent, finalScore.percent),
      attempts: stats.attempts + 1,
      lastPercent: finalScore.percent,
    };
    setStats(nextStats);
    AsyncStorage.setItem(STATS_KEY, JSON.stringify(nextStats)).catch(() => undefined);
    setPhase('results');
  };

  const getTopicTone = (topic: QuizTopic) => {
    if (topic === 'Online Harassment') return 'warning' as const;
    if (topic === 'Digital Safety') return 'safe' as const;
    if (topic === 'Evidence Collection') return 'primary' as const;
    return 'info' as const;
  };

  return (
    <ScreenContainer edges={['top', 'bottom', 'left', 'right']}>
      <AppHeader
        title="Safety Quiz"
        subtitle={
          phase === 'intro'
            ? 'Test your digital safety knowledge'
            : phase === 'playing'
              ? `Question ${currentIndex + 1} of ${activeQuestions.length}`
              : 'Your quiz results & review'
        }
        leftAction={{
          icon: 'arrow-back',
          label: 'Back',
          onPress: () => {
            if (phase === 'playing') setPhase('intro');
            else navigation.goBack();
          },
        }}
      />

      {/* INTRO PHASE */}
      {phase === 'intro' ? (
        <>
          <SurfaceCard tone="primary" elevated={false} padding="lg" style={styles.heroCard}>
            <View style={[styles.heroIcon, { backgroundColor: colors.surface }]}>
              <Ionicons name="help-circle-outline" size={32} color={colors.primary} />
            </View>
            <StatusBadge label="INTERACTIVE CHECK-UP" tone="primary" />
            <Text style={[typography.title, { color: colors.text, textAlign: 'center' }]}>
              Online Safety Quiz
            </Text>
            <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
              Practice recognizing harassment, preserving digital evidence, and protecting your
              privacy with instant, supportive explanations.
            </Text>

            <View style={styles.statsRow}>
              <View style={[styles.statPill, { backgroundColor: colors.surface }]}>
                <Text style={[typography.subheading, typography.tabular, { color: colors.text }]}>
                  {stats.attempts}
                </Text>
                <Text style={[typography.micro, { color: colors.textMuted }]}>ATTEMPTS</Text>
              </View>
              <View style={[styles.statPill, { backgroundColor: colors.surface }]}>
                <Text style={[typography.subheading, typography.tabular, { color: colors.primary }]}>
                  {stats.bestPercent}%
                </Text>
                <Text style={[typography.micro, { color: colors.textMuted }]}>BEST SCORE</Text>
              </View>
              <View style={[styles.statPill, { backgroundColor: colors.surface }]}>
                <Text style={[typography.subheading, typography.tabular, { color: colors.text }]}>
                  {activeQuestions.length}
                </Text>
                <Text style={[typography.micro, { color: colors.textMuted }]}>QUESTIONS</Text>
              </View>
            </View>
          </SurfaceCard>

          <View style={styles.sectionBlock}>
            <SectionHeader title="Choose Focus Area" />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.filterRow}
            >
              {(['All', ...QUIZ_TOPICS] as TopicFilter[]).map((topic) => {
                const active = selectedTopic === topic;
                return (
                  <Pressable
                    key={topic}
                    onPress={() => setSelectedTopic(topic)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active ? colors.primary : colors.surface,
                        borderColor: active ? colors.primary : colors.border,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        typography.caption,
                        { color: active ? colors.textInverse : colors.textSecondary },
                      ]}
                    >
                      {topic === 'All' ? `All Topics (${QUIZ_QUESTIONS.length})` : topic}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>

          <SurfaceCard padding="md">
            <Text style={[typography.micro, { color: colors.textMuted }]}>TOPICS COVERED</Text>
            {QUIZ_TOPICS.map((topic, idx) => {
              const count = QUIZ_QUESTIONS.filter((q) => q.topic === topic).length;
              return (
                <Pressable
                  key={topic}
                  onPress={() => startQuiz(topic)}
                  style={({ pressed }) => [
                    styles.topicRow,
                    idx > 0 && {
                      borderTopWidth: StyleSheet.hairlineWidth,
                      borderTopColor: colors.border,
                      paddingTop: spacing.md,
                    },
                    { opacity: pressed ? 0.72 : 1 },
                  ]}
                >
                  <StatusBadge label={topic.toUpperCase()} tone={getTopicTone(topic)} />
                  <Text style={[typography.caption, { color: colors.textMuted, marginLeft: 'auto' }]}>
                    {count} Qs
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.textMuted} />
                </Pressable>
              );
            })}
          </SurfaceCard>

          <PrimaryButton
            label={`Start ${selectedTopic === 'All' ? 'Full Quiz' : selectedTopic} (${activeQuestions.length} Qs)`}
            icon="play"
            fullWidth
            onPress={() => startQuiz(selectedTopic)}
          />
        </>
      ) : null}

      {/* PLAYING PHASE */}
      {phase === 'playing' && currentQuestion ? (
        <>
          {/* Progress Bar & Live Score */}
          <View style={styles.progressWrap}>
            <View style={styles.rowBetween}>
              <StatusBadge
                label={currentQuestion.topic.toUpperCase()}
                tone={getTopicTone(currentQuestion.topic)}
              />
              <Text style={[typography.caption, typography.tabular, { color: colors.textMuted }]}>
                Score: {liveCorrectCount}/{submittedCount} · Q{currentIndex + 1}/{activeQuestions.length}
              </Text>
            </View>
            <View style={[styles.progressTrack, { backgroundColor: colors.surfaceMuted }]}>
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.round(((currentIndex + 1) / activeQuestions.length) * 100)}%`,
                    backgroundColor: colors.primary,
                  },
                ]}
              />
            </View>
          </View>

          {/* Question Card */}
          <SurfaceCard padding="lg">
            <Text style={[typography.micro, { color: colors.textMuted }]}>
              SELECT ONE ANSWER, THEN SUBMIT
            </Text>
            <Text style={[typography.heading, { color: colors.text, lineHeight: 26 }]}>
              {currentQuestion.question}
            </Text>
          </SurfaceCard>

          {/* Answer Options */}
          <View style={styles.optionsStack}>
            {currentQuestion.options.map((option, idx) => {
              const isSelected = selectedAnswer === idx;
              const isCorrect = idx === currentQuestion.correctIndex;

              let bg = colors.surface;
              let border = isSelected ? colors.primary : colors.border;
              let textColor = colors.text;
              let letterBg = isSelected ? colors.primary : colors.surfaceMuted;
              let letterColor = isSelected ? '#FFFFFF' : colors.textSecondary;
              let iconName: keyof typeof Ionicons.glyphMap | null = isSelected
                ? 'radio-button-on'
                : 'radio-button-off';
              let iconColor = isSelected ? colors.primary : colors.textMuted;

              if (!isSubmitted && isSelected) {
                bg = colors.primarySoft;
              }

              if (isSubmitted) {
                if (isCorrect) {
                  bg = colors.safeSoft;
                  border = colors.safe;
                  letterBg = colors.safe;
                  letterColor = '#FFFFFF';
                  iconName = 'checkmark-circle';
                  iconColor = colors.safe;
                } else if (isSelected && !isCorrect) {
                  bg = colors.dangerSoft;
                  border = colors.danger;
                  letterBg = colors.danger;
                  letterColor = '#FFFFFF';
                  iconName = 'close-circle';
                  iconColor = colors.danger;
                } else {
                  bg = colors.surfaceMuted;
                  border = colors.border;
                  iconName = null;
                }
              }

              return (
                <Pressable
                  key={`opt_${idx}`}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected, disabled: isSubmitted }}
                  disabled={isSubmitted}
                  onPress={() => handleSelectOption(idx)}
                  style={({ pressed }) => [
                    styles.optionCard,
                    {
                      backgroundColor: bg,
                      borderColor: border,
                      opacity: !isSubmitted && pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <View style={[styles.optionLetter, { backgroundColor: letterBg }]}>
                    <Text style={[typography.micro, { color: letterColor }]}>
                      {String.fromCharCode(65 + idx)}
                    </Text>
                  </View>
                  <Text style={[typography.body, { color: textColor, flex: 1 }]}>{option}</Text>
                  {iconName ? <Ionicons name={iconName} size={22} color={iconColor} /> : null}
                </Pressable>
              );
            })}
          </View>

          {/* Submit button BEFORE submission; Instant feedback AFTER submission */}
          {!isSubmitted ? (
            <PrimaryButton
              label={
                selectedAnswer === undefined
                  ? 'Select an Answer to Submit'
                  : `Submit Answer (${String.fromCharCode(65 + selectedAnswer)})`
              }
              icon="checkmark-done"
              disabled={selectedAnswer === undefined}
              fullWidth
              onPress={handleSubmitAnswer}
            />
          ) : (
            <>
              <SurfaceCard
                tone={selectedAnswer === currentQuestion.correctIndex ? 'safe' : 'warning'}
                elevated={false}
                padding="md"
              >
                <View style={styles.rowStart}>
                  <Ionicons
                    name={
                      selectedAnswer === currentQuestion.correctIndex
                        ? 'checkmark-circle'
                        : 'bulb-outline'
                    }
                    size={22}
                    color={
                      selectedAnswer === currentQuestion.correctIndex
                        ? colors.safe
                        : colors.warning
                    }
                    style={{ marginTop: 1 }}
                  />
                  <View style={{ flex: 1, gap: 4 }}>
                    <Text
                      style={[
                        typography.micro,
                        {
                          color:
                            selectedAnswer === currentQuestion.correctIndex
                              ? colors.safe
                              : colors.warning,
                        },
                      ]}
                    >
                      {selectedAnswer === currentQuestion.correctIndex
                        ? 'CORRECT ANSWER'
                        : `NOT QUITE · CORRECT ANSWER: ${String.fromCharCode(
                            65 + currentQuestion.correctIndex
                          )}`}
                    </Text>
                    <Text style={[typography.body, { color: colors.text }]}>
                      {currentQuestion.explanation}
                    </Text>
                  </View>
                </View>
              </SurfaceCard>

              <PrimaryButton
                label={
                  currentIndex < activeQuestions.length - 1 ? 'Next Question' : 'View Results'
                }
                icon="arrow-forward"
                fullWidth
                onPress={handleNext}
              />
            </>
          )}
        </>
      ) : null}

      {/* RESULTS PHASE */}
      {phase === 'results' ? (
        <>
          <SurfaceCard
            tone={result.percent >= 70 ? 'safe' : 'primary'}
            elevated={false}
            padding="xl"
            style={styles.heroCard}
          >
            <View
              style={[
                styles.scoreCircle,
                {
                  backgroundColor: colors.surface,
                  borderColor: result.percent >= 70 ? colors.safe : colors.primary,
                },
              ]}
            >
              <Text
                style={[
                  typography.hero,
                  typography.tabular,
                  { color: result.percent >= 70 ? colors.safe : colors.primary },
                ]}
              >
                {result.percent}%
              </Text>
              <Text style={[typography.micro, { color: colors.textMuted }]}>
                {result.correctCount}/{result.totalCount}
              </Text>
            </View>
            <Text style={[typography.title, { color: colors.text, textAlign: 'center' }]}>
              {result.headline}
            </Text>
            <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center' }]}>
              {result.message}
            </Text>

            {/* Correct / Incorrect / Percentage Summary Pills */}
            <View style={styles.statsRow}>
              <View style={[styles.statPill, { backgroundColor: colors.surface }]}>
                <Text style={[typography.heading, typography.tabular, { color: colors.safe }]}>
                  {result.correctCount}
                </Text>
                <Text style={[typography.micro, { color: colors.textMuted }]}>CORRECT</Text>
              </View>
              <View style={[styles.statPill, { backgroundColor: colors.surface }]}>
                <Text style={[typography.heading, typography.tabular, { color: colors.danger }]}>
                  {result.incorrectCount}
                </Text>
                <Text style={[typography.micro, { color: colors.textMuted }]}>INCORRECT</Text>
              </View>
              <View style={[styles.statPill, { backgroundColor: colors.surface }]}>
                <Text style={[typography.heading, typography.tabular, { color: colors.primary }]}>
                  {result.percent}%
                </Text>
                <Text style={[typography.micro, { color: colors.textMuted }]}>PERCENT</Text>
              </View>
            </View>
          </SurfaceCard>

          {/* Topic Breakdown Bars */}
          {result.topicBreakdown.length > 0 ? (
            <View style={styles.sectionBlock}>
              <SectionHeader title="Score by Topic" />
              <SurfaceCard padding="lg">
                {result.topicBreakdown.map((item) => (
                  <View key={item.topic} style={styles.topicBarGroup}>
                    <View style={styles.rowBetween}>
                      <Text style={[typography.bodyStrong, { color: colors.text }]}>
                        {item.topic}
                      </Text>
                      <Text style={[typography.caption, typography.tabular, { color: colors.textMuted }]}>
                        {item.correct} right · {item.incorrect} wrong ({item.percent}%)
                      </Text>
                    </View>
                    <View style={[styles.progressTrack, { backgroundColor: colors.surfaceMuted }]}>
                      <View
                        style={[
                          styles.progressFill,
                          {
                            width: `${item.correct > 0 ? Math.max(item.percent, 8) : 0}%`,
                            backgroundColor:
                              item.percent >= 70 ? colors.safe : colors.primary,
                          },
                        ]}
                      />
                    </View>
                  </View>
                ))}
              </SurfaceCard>
            </View>
          ) : null}

          <View style={styles.sectionBlock}>
            <SectionHeader title="Answer Review" />
            <SurfaceCard padding="md">
              {activeQuestions.map((q, idx) => {
                const picked = answers[q.id];
                const isRight = picked === q.correctIndex;
                return (
                  <View
                    key={q.id}
                    style={[
                      styles.reviewRow,
                      idx > 0 && {
                        borderTopWidth: StyleSheet.hairlineWidth,
                        borderTopColor: colors.border,
                        paddingTop: spacing.md,
                      },
                    ]}
                  >
                    <Ionicons
                      name={isRight ? 'checkmark-circle' : 'close-circle'}
                      size={20}
                      color={isRight ? colors.safe : colors.danger}
                      style={{ marginTop: 2 }}
                    />
                    <View style={{ flex: 1, gap: 3 }}>
                      <Text style={[typography.bodyStrong, { color: colors.text }]}>
                        {q.question}
                      </Text>
                      {!isRight && picked !== undefined ? (
                        <Text style={[typography.caption, { color: colors.danger }]}>
                          Your answer: {q.options[picked]}
                        </Text>
                      ) : null}
                      <Text style={[typography.caption, { color: colors.safe }]}>
                        Correct answer: {q.options[q.correctIndex]}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </SurfaceCard>
          </View>

          <View style={styles.actionsStack}>
            <PrimaryButton
              label="Retake Quiz"
              icon="refresh"
              fullWidth
              onPress={() => startQuiz(selectedTopic)}
            />
            <PrimaryButton
              label="View Results Dashboard"
              variant="secondary"
              icon="analytics-outline"
              fullWidth
              onPress={() => navigation.navigate('ResultsDashboard')}
            />
            <PrimaryButton
              label="Choose Another Topic"
              variant="secondary"
              icon="options-outline"
              fullWidth
              onPress={() => setPhase('intro')}
            />
          </View>
        </>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sectionBlock: {
    gap: spacing.md,
  },
  heroCard: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  heroIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  statsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    alignSelf: 'stretch',
    marginTop: spacing.xs,
  },
  statPill: {
    flex: 1,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    alignItems: 'center',
    gap: 2,
  },
  filterRow: {
    gap: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 8,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  topicRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  progressWrap: {
    gap: spacing.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  rowStart: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  progressTrack: {
    width: '100%',
    height: 8,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  progressFill: {
    height: 8,
    borderRadius: radius.pill,
  },
  optionsStack: {
    gap: spacing.sm + 2,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1.5,
    padding: spacing.md + 2,
  },
  optionLetter: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreCircle: {
    width: 108,
    height: 108,
    borderRadius: 54,
    borderWidth: 3.5,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  reviewRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
  },
  topicBarGroup: {
    gap: 6,
  },
  actionsStack: {
    gap: spacing.sm,
  },
});
