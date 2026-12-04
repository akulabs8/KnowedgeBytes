import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ActivityIndicator, StatusBar, Image, LayoutAnimation, Platform, UIManager, ScrollView } from 'react-native';
import { useFonts, Poppins_700Bold } from '@expo-google-fonts/poppins';
import { Inter_400Regular, Inter_600SemiBold } from '@expo-google-fonts/inter';
import { SafeAreaView } from 'react-native-safe-area-context';
import { FontAwesome } from '@expo/vector-icons';
import { supabase } from '../../supabaseConfig';
import { useLocalSearchParams } from 'expo-router';


// Enable LayoutAnimation
if (Platform.OS === 'android') {
  if (UIManager.setLayoutAnimationEnabledExperimental) {
    UIManager.setLayoutAnimationEnabledExperimental(true);
  }
}

const COLORS = {
  indigo: '#4F46E5',
  teal: '#06B6D4',
  slate: '#F8FAFC', 
  midnight: '#1E293B',
  white: '#FFFFFF',
  grey: '#94A3B8',
  lightGrey: '#F1F5F9',
  gold: '#F59E0B',
  red: '#EF4444',
  green: '#10B981'
};

export default function HomeScreen() {
  const params = useLocalSearchParams();
  let [fontsLoaded] = useFonts({ Poppins_700Bold, Inter_400Regular, Inter_600SemiBold });

  // --- STATE ---
  const [moduleData, setModuleData] = useState<any>(null);
  
  // 1. Reading State
  const [cards, setCards] = useState<any[]>([]);
  const [cardIndex, setCardIndex] = useState(0);
  
  // 2. Quiz State
  const [questions, setQuestions] = useState<any[]>([]);
  const [quizIndex, setQuizIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null); 
  
  // 3. Modes
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'READING' | 'QUIZ' | 'RESULT'>('READING');

  useEffect(() => {
    if (params.specificModuleId) {
      fetchSpecificModule(params.specificModuleId as string);
    } else {
      fetchLatestModule();
    }
  }, [params.specificModuleId]);

  // --- DATA FETCHING ---

  async function fetchLatestModule() {
    setLoading(true);
    try {
      const { data: module } = await supabase.from('modules').select('*').order('created_at', { ascending: false }).limit(1).single();
      if (!module) throw new Error("No content");
      await loadContentForModule(module);
    } catch (error) { setLoading(false); }
  }

  async function fetchSpecificModule(id: string) {
    setLoading(true);
    try {
      const { data: module } = await supabase.from('modules').select('*').eq('id', id).single();
      await loadContentForModule(module);
    } catch (error) { setLoading(false); }
  }

  async function fetchRandomModule() {
    setLoading(true);
    try {
      const { data: allModules } = await supabase.from('modules').select('id, title, category');
      if (!allModules || allModules.length === 0) return;
      const randomModule = allModules[Math.floor(Math.random() * allModules.length)];
      await loadContentForModule(randomModule);
    } catch (error) { setLoading(false); }
  }

  async function loadContentForModule(module: any) {
    const { data: cardsData } = await supabase.from('cards').select('*').eq('module_id', module.id).order('order_index', { ascending: true });
    const { data: questionsData } = await supabase.from('questions').select('*').eq('module_id', module.id);

    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setModuleData(module);
    setCards(cardsData || []);
    setQuestions(questionsData || []);
    
    // --- RESET ALL STATE ON LOAD ---
    setCardIndex(0);
    setQuizIndex(0);
    setScore(0);
    setSelectedOption(null);
    setMode('READING');
    setLoading(false);
  }

  // --- HANDLERS ---

  const handleCardNext = () => {
    if (cardIndex < cards.length - 1) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setCardIndex(cardIndex + 1);
    } else {
      // User finished reading cards
      if (questions.length > 0) {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
        
        // --- FIX 1: RESET QUIZ STATE HERE ---
        // When entering quiz mode from cards, ALWAYS start fresh.
        setQuizIndex(0);
        setScore(0);
        setSelectedOption(null);
        setMode('QUIZ');
      } else {
        setMode('RESULT');
      }
    }
  };

  const handleCardBack = () => {
    if (cardIndex > 0) {
      LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
      setCardIndex(cardIndex - 1);
    }
  };

  const handleOptionSelect = (index: number) => {
    if (selectedOption !== null) return; 

    setSelectedOption(index);
    const currentQ = questions[quizIndex];
    const isCorrect = index === currentQ.correct_answer_index;

    // --- FIX 2: Ensure Score updates correctly ---
    // We only increment. Logic below ensures we reset to 0 elsewhere.
    if (isCorrect) setScore(prev => prev + 1);

    setTimeout(() => {
      if (quizIndex < questions.length - 1) {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
        setQuizIndex(quizIndex + 1);
        setSelectedOption(null);
      } else {
        LayoutAnimation.configureNext(LayoutAnimation.Presets.spring);
        setMode('RESULT');
        setSelectedOption(null);
      }
    }, 1000);
  };

  const handleReRead = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    
    // --- FIX 3: RESET EVERYTHING ON RE-READ ---
    setCardIndex(0);
    setQuizIndex(0);
    setScore(0);
    setSelectedOption(null);
    setMode('READING');
  };

  const handleRetakeTest = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    
    // --- FIX 4: RESET QUIZ SPECIFICALLY ---
    setQuizIndex(0);
    setScore(0);
    setSelectedOption(null);
    setMode('QUIZ');
  };

  // --- RENDER ---

  if (!fontsLoaded || loading) return <View style={styles.centerContainer}><ActivityIndicator color={COLORS.indigo} /></View>;

  // === VIEW 3: RESULT SCREEN ===
  if (mode === 'RESULT') {
    const percentage = questions.length > 0 ? (score / questions.length) * 100 : 100;
    const isPass = percentage >= 70;

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.resultContent}>
          <View style={[styles.badgeContainer, { backgroundColor: isPass ? '#ECFDF5' : '#FEF2F2' }]}>
            <FontAwesome name={isPass ? "trophy" : "bookmark"} size={50} color={isPass ? COLORS.green : COLORS.red} />
          </View>

          <Text style={styles.resultTitle}>{isPass ? "Knowledge Secured!" : "Keep Practicing"}</Text>
          <Text style={styles.resultSubtitle}>
            You scored <Text style={{color: COLORS.indigo, fontFamily: 'Poppins_700Bold'}}>{score} / {questions.length}</Text> correctly.
          </Text>

          <View style={{ width: '100%', gap: 12, marginTop: 30 }}>
            <TouchableOpacity style={styles.primaryButton} onPress={fetchRandomModule}>
              <Text style={styles.primaryButtonText}>Unlock Next Topic</Text>
              <FontAwesome name="arrow-right" size={16} color={COLORS.white} style={{marginLeft: 10}} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.outlineButton} onPress={handleRetakeTest}>
              <Text style={styles.outlineButtonText}>Re-take Test</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.textButton} onPress={handleReRead}>
              <Text style={styles.textButtonText}>Re-read this module</Text>
            </TouchableOpacity>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // === VIEW 2: QUIZ SCREEN ===
  if (mode === 'QUIZ') {
    const currentQ = questions[quizIndex];

    // Safety Guard
    if (!currentQ) {
       return (
        <SafeAreaView style={styles.centerContainer}>
          <ActivityIndicator size="small" color={COLORS.indigo} />
          <Text style={{ marginTop: 10, color: COLORS.grey }}>Loading Question...</Text>
          <TouchableOpacity onPress={() => setMode('RESULT')} style={{marginTop: 20}}>
            <Text style={{color: COLORS.indigo, fontFamily: 'Poppins_700Bold'}}>Skip</Text>
          </TouchableOpacity>
        </SafeAreaView>
      );
    }

    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.headerContainer}>
          <Text style={styles.progressText}>Question {quizIndex + 1} / {questions.length}</Text>
        </View>

        <View style={styles.quizContainer}>
          <Text style={styles.questionText}>{currentQ.question_text}</Text>
          
          <View style={{ gap: 12 }}>
            {currentQ.options.map((option: string, index: number) => {
              let bgColor = COLORS.white;
              let textColor = COLORS.midnight;
              let borderColor = 'transparent';

              if (selectedOption !== null) {
                if (index === currentQ.correct_answer_index) {
                  bgColor = '#ECFDF5'; 
                  textColor = COLORS.green;
                  borderColor = COLORS.green;
                } else if (index === selectedOption) {
                  bgColor = '#FEF2F2';
                  textColor = COLORS.red;
                  borderColor = COLORS.red;
                }
              }

              return (
                <TouchableOpacity 
                  key={index} 
                  style={[styles.optionButton, { backgroundColor: bgColor, borderColor: borderColor, borderWidth: 1 }]}
                  onPress={() => handleOptionSelect(index)}
                  disabled={selectedOption !== null}
                >
                  <Text style={[styles.optionText, { color: textColor }]}>{option}</Text>
                </TouchableOpacity>
              )
            })}
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // === VIEW 1: READING SCREEN ===
  const currentCard = cards[cardIndex];
  const progressPercent = ((cardIndex + 1) / cards.length) * 100;
  const isImageOnly = currentCard?.image_url && (!currentCard.content_text || currentCard.content_text.trim() === '');

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" />
      
      <View style={styles.headerContainer}>
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${progressPercent}%` }]} />
        </View>
      </View>

      <View style={styles.cardContainer}>
        <View style={styles.card}>
          <View style={{ flex: 1, overflow: 'hidden' }}>
            {isImageOnly ? (
               <View style={styles.fullImageContainer}>
                  <Text style={styles.moduleTitleSmall}>{moduleData?.title}</Text>
                  <Image source={{ uri: currentCard.image_url }} style={styles.fullImage} resizeMode="contain" />
               </View>
            ) : (
               <>
                  {currentCard?.image_url && (
                    <Image source={{ uri: currentCard.image_url }} style={styles.headerImage} resizeMode="cover" />
                  )}
                  <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={true}>
                    {moduleData?.category && (
                      <View style={styles.categoryTag}>
                        <Text style={styles.categoryText}>{moduleData.category}</Text>
                      </View>
                    )}
                    <Text style={styles.moduleTitle}>{moduleData?.title}</Text>
                    <Text style={styles.cardText}>{currentCard ? currentCard.content_text : ""}</Text>
                    <View style={{ height: 40 }} />
                  </ScrollView>
               </>
            )}
          </View>

          <View style={styles.minimalFooter}>
             <Text style={styles.pageCounter}>{cardIndex + 1} <Text style={{color: COLORS.grey}}>/ {cards.length}</Text></Text>
           {/* Right: A REAL Button (High Z-Index) */}
             <TouchableOpacity 
                style={styles.realNextButton} 
                onPress={handleCardNext}
                activeOpacity={0.6}
             >
               <Text style={styles.hintText}>
                 {cardIndex === cards.length - 1 ? "TAKE QUIZ" : "NEXT"}
               </Text>
               <View style={styles.circleIcon}>
                 <FontAwesome name="arrow-right" size={10} color={COLORS.white} />
               </View>
             </TouchableOpacity>
             {/* <View style={styles.hintContainer}>
               <Text style={styles.hintText}>{cardIndex === cards.length - 1 ? "TAKE QUIZ" : "NEXT CARD"}</Text>
               <FontAwesome name="chevron-right" size={10} color={COLORS.grey} style={{marginLeft: 6}} />
             </View> */}
          </View>
        </View>
      </View>

      <View style={styles.touchOverlay}>
        <TouchableOpacity style={styles.touchZone} onPress={handleCardBack} />
        <TouchableOpacity style={styles.touchZone} onPress={handleCardNext} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.slate },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.slate },
  headerContainer: { paddingHorizontal: 24, paddingTop: 10, paddingBottom: 10 },
  progressBarBg: { height: 6, backgroundColor: '#E2E8F0', borderRadius: 3, width: '100%' },
  progressBarFill: { height: '100%', backgroundColor: COLORS.teal, borderRadius: 3 },
  cardContainer: { flex: 1, padding: 20, paddingBottom: 30 },
  card: { flex: 1, backgroundColor: COLORS.white, borderRadius: 24, overflow: 'hidden', shadowColor: COLORS.indigo, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.1, shadowRadius: 24, elevation: 8 },
  headerImage: { width: '100%', height: 200 },
  fullImageContainer: { flex: 1, padding: 20, justifyContent: 'center' },
  fullImage: { flex: 1, width: '100%', height: '100%' },
  scrollContent: { padding: 24 },
  categoryTag: { alignSelf: 'flex-start', backgroundColor: '#EEF2FF', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginBottom: 12 },
  categoryText: { color: COLORS.indigo, fontFamily: 'Inter_600SemiBold', fontSize: 12 },
  moduleTitle: { fontFamily: 'Poppins_700Bold', fontSize: 22, color: COLORS.midnight, marginBottom: 16, lineHeight: 30 },
  moduleTitleSmall: { fontFamily: 'Poppins_700Bold', fontSize: 16, color: COLORS.grey, marginBottom: 10, textAlign: 'center' },
  cardText: { fontFamily: 'Inter_400Regular', fontSize: 18, color: COLORS.midnight, lineHeight: 28 },
  // minimalFooter: { height: 60, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 24, borderTopWidth: 1, borderTopColor: COLORS.lightGrey, backgroundColor: COLORS.white },
  // Updated Footer Styles
  minimalFooter: { 
    height: 70, // Slightly taller for better touch target
    flexDirection: 'row', 
    alignItems: 'center', 
    justifyContent: 'space-between', 
    paddingHorizontal: 24, 
    borderTopWidth: 1, 
    borderTopColor: COLORS.lightGrey, 
    backgroundColor: COLORS.white,
    zIndex: 20 // Ensure it sits above the touch overlay
  },
  
  realNextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.indigo, // Make it look active
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    shadowColor: COLORS.indigo,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2
  },
  
  hintText: { 
    fontFamily: 'Poppins_700Bold', 
    fontSize: 11, 
    color: COLORS.white, // White text on Indigo button
    letterSpacing: 0.5,
    marginRight: 8 
  },
  
  circleIcon: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center'
  },
  pageCounter: { fontFamily: 'Inter_600SemiBold', color: COLORS.midnight, fontSize: 14 },
  hintContainer: { flexDirection: 'row', alignItems: 'center' },
  // hintText: { fontFamily: 'Inter_600SemiBold', fontSize: 10, color: COLORS.grey, letterSpacing: 1 },
  // touchOverlay: { ...StyleSheet.absoluteFillObject, flexDirection: 'row', zIndex: 10, marginTop: 100, marginBottom: 80 },
touchOverlay: { 
    ...StyleSheet.absoluteFillObject, 
    flexDirection: 'row', 
    zIndex: 10, 
    marginTop: 80, // Below header
    marginBottom: 80 // IMPORTANT: Stop above the footer so the footer buttons are clickable!
  },
  touchZone: { flex: 1 },
  quizContainer: { flex: 1, padding: 24, justifyContent: 'center' },
  questionText: { fontFamily: 'Poppins_700Bold', fontSize: 22, color: COLORS.midnight, marginBottom: 30, textAlign: 'center' },
  optionButton: { padding: 16, borderRadius: 16, backgroundColor: COLORS.white, shadowColor: COLORS.grey, shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.1, shadowRadius: 4, elevation: 2 },
  optionText: { fontFamily: 'Inter_600SemiBold', fontSize: 16 },
  progressText: { fontFamily: 'Inter_600SemiBold', color: COLORS.grey, textAlign: 'center' },
  resultContent: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 },
  badgeContainer: { width: 100, height: 100, borderRadius: 50, justifyContent: 'center', alignItems: 'center', marginBottom: 24 },
  resultTitle: { fontFamily: 'Poppins_700Bold', fontSize: 28, color: COLORS.midnight, marginBottom: 8 },
  resultSubtitle: { fontFamily: 'Inter_400Regular', fontSize: 16, color: COLORS.grey, textAlign: 'center' },
  primaryButton: { backgroundColor: COLORS.indigo, flexDirection: 'row', alignItems: 'center', paddingVertical: 16, paddingHorizontal: 32, borderRadius: 30, width: '100%', justifyContent: 'center', shadowColor: COLORS.indigo, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  primaryButtonText: { fontFamily: 'Poppins_700Bold', color: COLORS.white, fontSize: 16 },
  outlineButton: { backgroundColor: 'transparent', borderWidth: 2, borderColor: COLORS.indigo, paddingVertical: 14, borderRadius: 30, width: '100%', alignItems: 'center' },
  outlineButtonText: { fontFamily: 'Poppins_700Bold', color: COLORS.indigo, fontSize: 16 },
  textButton: { padding: 10, alignItems: 'center' },
  textButtonText: { fontFamily: 'Inter_600SemiBold', color: COLORS.grey, fontSize: 14 },
});