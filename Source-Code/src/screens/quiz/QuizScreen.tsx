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
  const hasAnsweredCurrent = selectedAnswer !== undefined;

  const result = useMemo(
    () => calculateQuizScore(activeQuestions, answers),
    [activeQuestions, answers]
  );

  const startQuiz = (topic: TopicFilter = selectedTopic) => {
    setSelectedTopic(topic);
    setCurrentIndex(0);
    setAnswers({});
    setPhase('playing');
  };

  const handleSelectOption = (optionIndex: number) => {
    if (!currentQuestion || hasAnsweredCurrent) return;
    setAnswers((prev) => ({ ...prev, [currentQuestion.id]: optionIndex }));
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
          {/* Progress Bar */}
          <View style={styles.progressWrap}>
            <View style={styles.rowBetween}>
              <StatusBadge
                label={currentQuestion.topic.toUpperCase()}
                tone={getTopicTone(currentQuestion.topic)}
              />
              <Text style={[typography.caption, typography.tabular, { color: colors.textMuted }]}>
                {currentIndex + 1} / {activeQuestions.length}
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
              let border = colors.border;
              let textColor = colors.text;
              let iconName: keyof typeof Ionicons.glyphMap | null = null;
              let iconColor = colors.primary;

              if (hasAnsweredCurrent) {
                if (isCorrect) {
                  bg = colors.safeSoft;
                  border = colors.safe;
                  textColor = colors.text;
                  iconName = 'checkmark-circle';
                  iconColor = colors.safe;
                } else if (isSelected && !isCorrect) {
                  bg = colors.dangerSoft;
                  border = colors.danger;
                  textColor = colors.text;
                  iconName = 'close-circle';
                  iconColor = colors.danger;
                }
              }

              return (
                <Pressable
                  key={`opt_${idx}`}
                  accessibilityRole="button"
                  disabled={hasAnsweredCurrent}
                  onPress={() => handleSelectOption(idx)}
                  style={({ pressed }) => [
                    styles.optionCard,
                    {
                      backgroundColor: bg,
                      borderColor: border,
                      opacity: !hasAnsweredCurrent && pressed ? 0.85 : 1,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.optionLetter,
                      {
                        backgroundColor:
                          hasAnsweredCurrent && isCorrect
                            ? colors.safe
                            : hasAnsweredCurrent && isSelected
                              ? colors.danger
                              : colors.surfaceMuted,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        typography.micro,
                        {
                          color:
                            hasAnsweredCurrent && (isCorrect || isSelected)
                              ? '#FFFFFF'
                              : colors.textSecondary,
                        },
                      ]}
                    >
                      {String.fromCharCode(65 + idx)}
                    </Text>
                  </View>
                  <Text style={[typography.body, { color: textColor, flex: 1 }]}>{option}</Text>
                  {iconName ? <Ionicons name={iconName} size={22} color={iconColor} /> : null}
                </Pressable>
              );
            })}
          </View>

          {/* Explanation Banner */}
          {hasAnsweredCurrent ? (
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
                    size={20}
                    color={
                      selectedAnswer === currentQuestion.correctIndex
                        ? colors.safe
                        : colors.warning
                    }
                    style={{ marginTop: 1 }}
                  />
                  <View style={{ flex: 1, gap: 3 }}>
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
                        ? 'CORRECT'
                        : 'GOOD TO KNOW'}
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
          ) : null}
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
          </SurfaceCard>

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
                      <Text style={[typography.caption, { color: colors.textMuted }]}>
                        Best answer: {q.options[q.correctIndex]}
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
  actionsStack: {
    gap: spacing.sm,
  },
});
