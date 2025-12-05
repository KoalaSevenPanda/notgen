import React, { useState, useEffect, useRef } from 'react';
import { DatabaseService } from '../../../services/DatabaseService';
import { AIService } from '../../../services/AIService';

import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Animated,
  Easing,
  Platform, // Web kontrolü için eklendi
} from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useLanguage } from '../../../localization/i18n';
import { useTheme } from '../../../contexts/ThemeContext';

export default function QuizScreen() {
  const { id, language } = useLocalSearchParams<{ id: string, language: string }>();
  const router = useRouter();
  const { t } = useLanguage();
  const { colors } = useTheme();

  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState<any[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [wrongTopics, setWrongTopics] = useState<string[]>([]);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  const animatedValues = useRef<Animated.Value[]>([]).current;
  const fadeNext = useRef(new Animated.Value(0)).current;

  // Web'de useNativeDriver: true çalışmaz, o yüzden platforma göre belirliyoruz
  const USE_NATIVE_DRIVER = Platform.OS !== 'web';

  useEffect(() => {
    loadQuiz();
  }, []);

  useEffect(() => {
    if (questions[currentQuestion]?.options) {
      animatedValues.length = 0;
      questions[currentQuestion].options.forEach(() => animatedValues.push(new Animated.Value(0)));
    }
    fadeNext.setValue(0);
  }, [currentQuestion, questions]);

  const loadQuiz = async () => {
    try {
      // WEB GÜVENLİK ÖNLEMİ: Eğer DatabaseService Web desteklemiyorsa burada patlamasın
      if (Platform.OS === 'web' && !DatabaseService.getCourseById) {
         throw new Error("Web'de yerel veritabanı desteklenmiyor.");
      }

      const course = await DatabaseService.getCourseById(id);
      
      if (course && course.notes) {
        let textToQuiz = course.notes;
        if (language && language !== 'Orijinal' && course.translations?.[language]) {
          textToQuiz = course.translations[language];
        }
        const generatedQuiz = await AIService.generateQuiz(textToQuiz);
        if (generatedQuiz) setQuestions(generatedQuiz);
        else throw new Error("Quiz boş");
      } else {
        Alert.alert(t('error_general'), "Not bulunamadı.");
        router.back();
      }
    } catch (error) {
      console.log('Quiz Load Error:', error);
      // Hata olsa bile kullanıcıya nazikçe bildirip geri dönüyoruz
      Alert.alert(t('error_general'), "Quiz hazırlanamadı (Veri kaynağına erişilemedi).");
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const handleOptionSelect = (index: number) => {
    if (isAnswered) return;
    setSelectedOption(index);
    setIsAnswered(true);
    const question = questions[currentQuestion];
    if (index === question.correctAnswer) setScore(score + 1);
    else setWrongTopics(prev => [...prev, question.topic]);

    question.options.forEach((_: string, i: number) => {
      Animated.timing(animatedValues[i], {
        toValue: i === question.correctAnswer ? 1 : i === index ? -1 : 0,
        duration: 500,
        easing: Easing.out(Easing.ease),
        useNativeDriver: false, // Renk animasyonu için false olmalı
      }).start();
    });

    Animated.timing(fadeNext, {
      toValue: 1,
      duration: 500,
      useNativeDriver: USE_NATIVE_DRIVER, // Opacity için web'de false/true ayrımı
    }).start();
  };

  const handleNext = () => {
    if (currentQuestion < questions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else setQuizFinished(true);
  };

  const getOptionStyle = (index: number) => {
    if (!isAnswered) return [styles.optionButton, { backgroundColor: colors.card, borderColor: colors.border }];

    const backgroundColor = animatedValues[index]?.interpolate({
      inputRange: [-1, 0, 1],
      outputRange: [colors.errorBg || '#FFEBEE', colors.card, colors.successBg || '#E8F5E9'],
    }) || colors.card;

    const scale = animatedValues[index]?.interpolate({
      inputRange: [-1, 0, 1],
      outputRange: [0.95, 1, 1.05],
    }) || 1;

    return [styles.optionButton, { backgroundColor, transform: [{ scale }], borderColor: colors.border }];
  };

  if (loading)
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={{ marginTop: 15, fontSize: 16, color: colors.textSecondary }}>{t('quiz_loading')}</Text>
      </View>
    );

  if (quizFinished) {
    const uniqueTopics = [...new Set(wrongTopics)];
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={[styles.resultCard, { backgroundColor: colors.card }]}>
          <Ionicons name="trophy" size={80} color={colors.primary} />
          <Text style={[styles.resultTitle, { color: colors.text }]}>{t('quiz_completed')}</Text>
          <Text style={[styles.scoreText, { color: colors.primary }]}>{score} / {questions.length}</Text>
          <Text style={[styles.scoreLabel, { color: colors.textSecondary }]}>{t('quiz_score')}</Text>
        </View>
        <View style={styles.feedbackSection}>
          {uniqueTopics.length > 0 ? (
            <>
              <Text style={[styles.feedbackTitle, { color: colors.text }]}>{t('quiz_weak_topics')}</Text>
              {uniqueTopics.map((topic, i) => (
                <View key={i} style={[styles.topicItem, { backgroundColor: colors.errorBg }]}>
                  <Ionicons name="alert-circle" size={20} color={colors.error} />
                  <Text style={[styles.topicText, { color: colors.error }]}>{topic}</Text>
                </View>
              ))}
            </>
          ) : (
            <View style={styles.perfectScore}>
              <Ionicons name="checkmark-circle" size={50} color={colors.primary} />
              <Text style={[styles.perfectText, { color: colors.primary }]}>{t('quiz_perfect')}</Text>
            </View>
          )}
        </View>
        <View style={styles.footer}>
          <TouchableOpacity style={[styles.buttonOutline, { borderColor: colors.primary }]} onPress={() => {
            setScore(0); setCurrentQuestion(0); setWrongTopics([]); setQuizFinished(false); setIsAnswered(false); setSelectedOption(null);
          }}>
            <Text style={[styles.buttonOutlineText, { color: colors.primary }]}>{t('btn_retry')}</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.buttonPrimary, { backgroundColor: colors.primary }]} onPress={() => router.back()}>
            <Text style={{ color: '#FFF', fontWeight: 'bold' }}>{t('btn_finish')}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const question = questions[currentQuestion];

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ title: t('quiz_title') }} />
      <View style={styles.header}>
        <Text style={[styles.progressText, { color: colors.textSecondary }]}>{t('question_progress')} {currentQuestion + 1} / {questions.length}</Text>
        <View style={[styles.progressBarBg, { backgroundColor: colors.border }]}>
          <View style={[styles.progressBarFill, { width: `${((currentQuestion + 1) / questions.length) * 100}%`, backgroundColor: colors.primary }]} />
        </View>
      </View>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.questionText, { color: colors.text }]}>{question.question}</Text>
        <View style={styles.optionsContainer}>
          {question.options.map((option: string, index: number) => (
            <Animated.View key={index} style={getOptionStyle(index)}>
              <TouchableOpacity style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }} onPress={() => handleOptionSelect(index)} disabled={isAnswered}>
                <View style={[styles.optionCircle, { backgroundColor: colors.card }]}>
                  <Text style={[styles.optionLetter, { color: colors.textSecondary }]}>{['A','B','C','D'][index]}</Text>
                </View>
                <Text style={[styles.optionText, { color: colors.text }]}>{option}</Text>
                {isAnswered && index === question.correctAnswer && <Ionicons name="checkmark-circle" size={24} color={colors.success} style={{marginLeft: 'auto'}} />}
                {isAnswered && index === selectedOption && index !== question.correctAnswer && <Ionicons name="close-circle" size={24} color={colors.error} style={{marginLeft: 'auto'}} />}
              </TouchableOpacity>
            </Animated.View>
          ))}
        </View>
      </ScrollView>
      {isAnswered && (
        <Animated.View style={[styles.nextButtonContainer, { opacity: fadeNext }]}>
          <TouchableOpacity style={[styles.nextButton, { backgroundColor: colors.primary }]} onPress={handleNext}>
            <Text style={styles.nextButtonText}>{currentQuestion < questions.length - 1 ? t('next_question') : t('see_results')}</Text>
            <Ionicons name="arrow-forward" size={20} color="#FFF" />
          </TouchableOpacity>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: { marginBottom: 20, marginTop: 10 },
  progressText: { textAlign: 'center', marginBottom: 10, fontWeight: '600' },
  progressBarBg: { height: 8, borderRadius: 4 },
  progressBarFill: { height: 8, borderRadius: 4 },
  content: { flex: 1 },
  questionText: { fontSize: 20, fontWeight: 'bold', marginBottom: 25, lineHeight: 30 },
  optionsContainer: { gap: 12 },
  optionButton: { flexDirection: 'row', alignItems: 'center', padding: 16, borderRadius: 12, borderWidth: 1 },
  optionCircle: { width: 32, height: 32, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginRight: 12 },
  optionLetter: { fontWeight: 'bold' },
  optionText: { fontSize: 16, flex: 1 },
  resultCard: { alignItems: 'center', padding: 30, borderRadius: 20, marginBottom: 30, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 10, elevation: 5 },
  resultTitle: { fontSize: 24, fontWeight: 'bold', marginTop: 15 },
  scoreText: { fontSize: 48, fontWeight: 'bold', marginVertical: 10 },
  scoreLabel: { fontSize: 16 },
  feedbackSection: { flex: 1 },
  feedbackTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 15 },
  topicItem: { flexDirection: 'row', alignItems: 'center', padding: 15, borderRadius: 12, marginBottom: 10 },
  topicText: { marginLeft: 10, fontWeight: '500' },
  perfectScore: { alignItems: 'center', marginTop: 30 },
  perfectText: { marginTop: 10, fontSize: 16, fontWeight: '600' },
  footer: { flexDirection: 'row', gap: 15 },
  buttonOutline: { flex: 1, padding: 16, borderRadius: 12, alignItems: 'center', borderWidth: 1 },
  buttonOutlineText: { fontWeight: 'bold' },
  buttonPrimary: { flex: 1, padding: 16, borderRadius: 12, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 10 },
  nextButtonContainer: { marginTop: 20, marginBottom: 20 },
  nextButton: { flexDirection: 'row', padding: 16, borderRadius: 12, justifyContent: 'center', alignItems: 'center', gap: 10 },
  nextButtonText: { color: '#FFF', fontWeight: 'bold', fontSize: 18 },
});