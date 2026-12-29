import type { LangCode } from './languages';

/**
 * Observed on-screen strings per language, keyed by uiCopy key.
 *
 * Values for en/hi/te/kn are copied verbatim from the axl-test app's own i18n dictionaries
 * (same message keys noted in the comments), so they match what the app renders. A string the
 * app shows in English for every language is listed under `en` only; the lookup falls back to
 * English solely for keys marked `englishOnly`.
 *
 * `{number}` / `{milestone}` placeholders are filled by `copyRe(..., { vars })`.
 * Missing keys per language are reported by `npm run lang:check`.
 */
export const UI_COPY_DATA = {
  // ---- Login (LOGIN_*) ----
  guestTab: { en: ['Guest'], hi: ['अतिथि'], te: ['అతిథి'], kn: ['ಅತಿಥಿ'], as: ['অতিথি'] },
  studentTab: { en: ['Student'], hi: ['छात्र'], te: ['విద్యార్థి'], kn: ['ವಿದ್ಯಾರ್ಥಿ'], as: ['ছাত্ৰ-ছাত্ৰী'] },
  loginAsGuest: {
    en: ['Login as Guest'], hi: ['अतिथि के रूप में लॉगिन करें'], te: ['అతిథిగా లాగిన్ చేయండి'], kn: ['ಅತಿಥಿಯಾಗಿ ಲಾಗಿನ್ ಮಾಡಿ'], as: ['অতিথি হিচাপে লগইন কৰক'],
  },
  // LOGIN_BTN_STUDENT
  loginAsStudent: {
    en: ['Login as Student'], hi: ['छात्र के रूप में लॉगिन करें'], te: ['విద్యార్థిగా లాగిన్ చేయండి'], kn: ['ವಿದ್ಯಾರ್ಥಿಯಾಗಿ ಲಾಗಿನ್ ಮಾಡಿ'], as: ['ছাত্ৰ-ছাত্ৰী হিচাপে লগইন কৰক'],
  },
  // LOGIN_GRADE_PLACEHOLDER (first option of the Grade dropdown)
  gradePlaceholder: { en: ['Select Grade'], hi: ['कक्षा चुनें'], te: ['తరగతి ఎంచుకోండి'], kn: ['ತರಗತಿ ಆಯ್ಕೆಮಾಡಿ'], as: ['শ্ৰেণী বাছনি কৰক'] },
  userIdPlaceholder: { en: ['User ID'], hi: ['यूज़र आईडी'], te: ['యూజర్ ఐడి'], kn: ['ಬಳಕೆದಾರ ಐಡಿ'], as: ['ইউজাৰ আইডি'] },
  passwordPlaceholder: { en: ['Password'], hi: ['पासवर्ड'], te: ['పాస్‌వర్డ్'], kn: ['ಪಾಸ್‌ವರ್ಡ್'], as: ['পাছৱৰ্ড'] },
  loginErrorGrade: { en: ['Select a grade'], hi: ['कक्षा चुनें'], te: ['తరగతి ఎంచుకోండి'], kn: ['ತರಗತಿ ಆಯ್ಕೆಮಾಡಿ'], as: ['এটা শ্ৰেণী বাছনি কৰক'] },
  // Option labels "Grade 1".."Grade 5" (LOGIN_GRADE_OPTION), translated once the login pill is switched.
  gradeOption: { en: ['Grade {number}'], hi: ['कक्षा {number}'], te: ['తరగతి {number}'], kn: ['ತರಗತಿ {number}'], as: ['শ্ৰেণী {number}'] },

  // ---- Language modal (LOGIN_LANG_MODAL_*) ----
  languageModalDone: { en: ['Done'], hi: ['हो गया'], te: ['పూర్తయింది'], kn: ['ಮುಗಿಯಿತು'], as: ['সম্পন্ন'] },

  // ---- Audio check (MICCHECK_*) ----
  micGreeting: {
    en: ["Hi! What's your name?"], hi: ['नमस्ते! आपका नाम क्या है?'], te: ['నమస్కారం! మీ పేరు ఏమిటి?'], kn: ['ನಮಸ್ಕಾರ! ನಿಮ್ಮ ಹೆಸರೇನು?'], as: ['নমস্কাৰ! আপোনাৰ নাম কি?'],
  },
  micListening: { en: ["We're listening..."], hi: ['हम सुन रहे हैं...'], te: ['మేము వింటున్నాము...'], kn: ['ನಾವು ಕೇಳುತ್ತಿದ್ದೇವೆ...'], as: ['আমি শুনি আছোঁ...'] },
  micNotCaught: { en: ["Didn't catch that!"], hi: ['सुनाई नहीं दिया!'], te: ['అది వినిపించలేదు!'], kn: ['ಅದು ಕೇಳಿಸಲಿಲ್ಲ!'], as: ['শুনিব নোৱাৰিলোঁ!'] },
  micNiceToMeet: {
    en: ['Nice to meet you!'], hi: ['आपसे मिलकर अच्छा लगा!'], te: ['మిమ్మల్ని కలవడం సంతోషం!'], kn: ['ನಿಮ್ಮನ್ನು ಭೇಟಿಯಾಗಿ ಸಂತೋಷ!'], as: ['আপোনাক লগ পাই ভাল লাগিল!'],
  },
  micError: {
    en: ["We can't hear you. Make sure your microphone is on."],
    hi: ['हमें आपकी आवाज़ सुनाई नहीं दे रही। कृपया देखें कि आपका माइक्रोफ़ोन चालू है।'],
    te: ['మీరు మాకు వినిపించడం లేదు. మీ మైక్రోఫోన్ ఆన్‌లో ఉందో చూడండి.'],
    kn: ['ನಮಗೆ ನೀವು ಕೇಳಿಸುತ್ತಿಲ್ಲ. ನಿಮ್ಮ ಮೈಕ್ರೊಫೋನ್ ಆನ್ ಇದೆಯೇ ಎಂದು ಪರಿಶೀಲಿಸಿ.'], as: ["আমি আপোনাক শুনিব পৰা নাই। আপোনাৰ মাইক্ৰ'ফোন অন আছে নে নাই নিশ্চিত কৰক।"],
  },
  micTryAgain: { en: ['Try again'], hi: ['फिर कोशिश करें'], te: ['మళ్ళీ ప్రయత్నించండి'], kn: ['ಇನ್ನೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ'], as: ['আকৌ চেষ্টা কৰক'] },

  // ---- Discovery (ASSESSMENT_* / DISCOVER_*) ----
  // DISCOVER_DEMO_ITEM_TEXT (the demo item before Set 1)
  demoItemText: { en: ['This is how it works.'], hi: ['यह ऐसे काम करता है।'], te: ['ఇది ఇలా పని చేస్తుంది.'], kn: ['ಇದು ಹೀಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ.'], as: ['এইদৰে কাম কৰে।'] },
  // COMMON_INSTRUCTION_LANGUAGE (header menu)
  instructionLanguage: { en: ['Instruction Language'], hi: ['निर्देश भाषा'], te: ['సూచనా భాష'], kn: ['ಸೂಚನಾ ಭಾಷೆ'], as: ['নিৰ্দেশনাৰ ভাষা'] },
  startAssessment: {
    en: ['Start Assessment'], hi: ['असेसमेंट शुरू करें'], te: ['మూల్యాంకనాన్ని ప్రారంభించండి'], kn: ['ಮೌಲ್ಯಮಾಪನ ಪ್ರಾರಂಭಿಸಿ'], as: ['মূল্যায়ন আৰম্ভ কৰক'],
  },
  findStartingPoint: {
    en: ["Let's find your starting point!"], hi: ['चलिए आपकी शुरुआत का स्तर पता करते हैं!'],
    te: ['మీ ప్రారంభ స్థాయిని కనుగొందాం!'], kn: ['ನಿಮ್ಮ ಪ್ರಾರಂಭದ ಹಂತವನ್ನು ಕಂಡುಹಿಡಿಯೋಣ!'], as: ["আহক, আপুনি ক'ৰ পৰা আৰম্ভ কৰিব সেয়া বিচাৰি উলিয়াওঁ!"],
  },
  demoBanner: {
    en: ["Demo — this one doesn't count"], hi: ['डेमो — इसकी गिनती नहीं होगी'], te: ['డెమో — ఇది లెక్కలోకి రాదు'], kn: ['ಡೆಮೊ — ಇದು ಲೆಕ್ಕಕ್ಕೆ ಬರುವುದಿಲ್ಲ'], as: ["ডেম' — এইটো গণনা কৰা নহ'ব"],
  },
  contentSentences: { en: ['SENTENCES'], hi: ['वाक्य'], te: ['వాక్యాలు'], kn: ['ವಾಕ್ಯಗಳು'], as: ['বাক্য'] },
  contentWords: { en: ['WORDS'], hi: ['शब्द'], te: ['పదాలు'], kn: ['ಪದಗಳು'], as: ['শব্দ'] },
  contentLetters: { en: ['SOUNDS & LETTERS'], hi: ['ध्वनियाँ और अक्षर'], te: ['శబ్దాలు మరియు అక్షరాలు'], kn: ['ಶಬ್ದಗಳು ಮತ್ತು ಅಕ್ಷರಗಳು'], as: ['ধ্বনি আৰু আখৰ'] },
  setComplete: {
    en: ['Set {number} Complete'], hi: ['सेट {number} पूरा हुआ'], te: ['సెట్ {number} పూర్తయింది'], kn: ['ಸೆಟ್ {number} ಪೂರ್ಣಗೊಂಡಿದೆ'], as: ['ছেট {number} সম্পূৰ্ণ'],
  },
  startSet: {
    en: ['START SET {number}'], hi: ['सेट {number} शुरू करें'], te: ['సెట్ {number} ప్రారంభించండి'], kn: ['ಸೆಟ್ {number} ಪ್ರಾರಂಭಿಸಿ'], as: ['ছেট {number} আৰম্ভ কৰক'],
  },
  continueLabel: { en: ['Continue'], hi: ['जारी रखें'], te: ['కొనసాగించండి'], kn: ['ಮುಂದುವರಿಸಿ'], as: ['আগবাঢ়ক'] },
  evaluating: {
    en: ['Evaluating your responses...'], hi: ['आपके उत्तरों का मूल्यांकन हो रहा है...'],
    te: ['మీ సమాధానాలను మూల్యాంకనం చేస్తున్నాము...'], kn: ['ನಿಮ್ಮ ಉತ್ತರಗಳನ್ನು ಮೌಲ್ಯಮಾಪನ ಮಾಡಲಾಗುತ್ತಿದೆ...'], as: ['আপোনাৰ উত্তৰ মূল্যায়ন কৰি আছোঁ...'],
  },
  placementComplete: { en: ['ASSESSMENT COMPLETE'], hi: ['असेसमेंट पूरा हुआ'], te: ['మూల్యాంకనం పూర్తయింది'], kn: ['ಮೌಲ್ಯಮಾಪನ ಪೂರ್ಣಗೊಂಡಿದೆ'], as: ['মূল্যায়ন সম্পূৰ্ণ'] },
  placementHeading: {
    en: ["You're ready to begin!"], hi: ['आप शुरू करने के लिए तैयार हैं!'], te: ['మీరు ప్రారంభించడానికి సిద్ధంగా ఉన్నారు!'], kn: ['ನೀವು ಪ್ರಾರಂಭಿಸಲು ಸಿದ್ಧರಾಗಿದ್ದೀರಿ!'], as: ['আপুনি আৰম্ভ কৰিবলৈ সাজু!'],
  },
  // DISCOVER_VIEW_ROADMAP: English on every language on axl-test; translated on lab2/UAT builds.
  viewMyRoadmap: {
    en: ['VIEW MY ROADMAP'], hi: ['मेरा रोडमैप देखें', 'VIEW MY ROADMAP'], te: ['నా రోడ్‌మ్యాప్ చూడండి', 'VIEW MY ROADMAP'], kn: ['ನನ್ನ ರೋಡ್‌ಮ್ಯಾಪ್ ನೋಡಿ', 'VIEW MY ROADMAP'], as: ['মোৰ ৰোডমেপ চাওক', 'VIEW MY ROADMAP'],
  },

  // ---- Roadmap / F1 entry (ROADMAP_* / MILESTONE_INTRO_CTA) ----
  startMilestoneActivity: {
    en: ['Start {milestone} Activity'], hi: ['{milestone} गतिविधि शुरू करें'], te: ['{milestone} కార్యకలాపం ప్రారంభించండి'], kn: ['{milestone} ಚಟುವಟಿಕೆ ಪ್ರಾರಂಭಿಸಿ'], as: ['{milestone} কাৰ্যকলাপ আৰম্ভ কৰক'],
  },
  // ---- Session story (STORY_*), shown once per session before the ALL activity (UAT, Dec 2026) ----
  // The app offers it for en/te/kn/as; hi strings exist but are not shown.
  storyRoadmapCta: { en: ['Read a story'], hi: ['एक कहानी पढ़ो'], te: ['ఒక కథ చదవండి'], kn: ['ಒಂದು ಕಥೆ ಓದಿ'], as: ['এটা সাধু পঢ়া'] },
  storyIntroTitle: {
    en: ["Hi there! Let's read a story first."], hi: ['नमस्ते! पहले एक कहानी पढ़ते हैं।'], te: ['హాయ్! ముందు ఒక కథ చదువుదాం.'], kn: ['ನಮಸ್ಕಾರ! ಮೊದಲು ಒಂದು ಕಥೆ ಓದೋಣ.'], as: ['নমস্কাৰ! আহা, প্ৰথমে এটা সাধু পঢ়োঁ।'],
  },
  storyIntroCta: { en: ["Read today's story"], hi: ['आज की कहानी पढ़ो'], te: ['ఈ రోజు కథ చదవండి'], kn: ['ಇಂದಿನ ಕಥೆ ಓದಿ'], as: ['আজিৰ সাধুটো পঢ়া'] },
  storyListen: { en: ['Listen to this page'], hi: ['यह पन्ना सुनो'], te: ['ఈ పేజీ విను'], kn: ['ಈ ಪುಟವನ್ನು ಕೇಳು'], as: ['এই পৃষ্ঠাটো শুনা'] },
  storyNextPage: { en: ['Next page'], hi: ['अगला पन्ना'], te: ['తదుపరి పేజీ'], kn: ['ಮುಂದಿನ ಪುಟ'], as: ['পিছৰ পৃষ্ঠা'] },
  storyFinish: { en: ['Finish'], hi: ['पूरा करो'], te: ['పూర్తి చేయండి'], kn: ['ಮುಗಿಸಿ'], as: ['শেষ'] },
  storyPageOf: { en: ['Page {page} of {total}'], hi: ['पन्ना {page} / {total}'], te: ['పేజీ {page} / {total}'], kn: ['ಪುಟ {page} / {total}'], as: ['পৃষ্ঠা {page} / {total}'] },
  storyDone: { en: ['Story done'], hi: ['कहानी पूरी'], te: ['కథ పూర్తయింది'], kn: ['ಕಥೆ ಮುಗಿಯಿತು'], as: ['সাধু শেষ'] },
  storyStartSession: { en: ['Start my ALL session'], hi: ['मेरा ALL सत्र शुरू करो'], te: ['నా ALL సెషన్ ప్రారంభించండి'], kn: ['ನನ್ನ ALL ಅವಧಿ ಪ್ರಾರಂಭಿಸಿ'], as: ['মোৰ ALL ছেশ্যন আৰম্ভ কৰা'] },
  // ---- Foundation F1–F3 games (Letter Train / Hunt / Launcher, Memory Challenge) ----
  // Copied from the app's i18n dictionaries (bundle keys in each comment); trailing "➜" dropped.
  // FOUNDATION_COMPLETE_TITLE
  foundationComplete: { en: ['Foundation {number} Complete!'], hi: ['फाउंडेशन {number} पूरा हुआ!'], te: ['ఫౌండేషన్ {number} పూర్తయింది!'], kn: ['ಫೌಂಡೇಶನ್ {number} ಪೂರ್ಣಗೊಂಡಿದೆ!'], as: ['ভিত্তি {number} সম্পূৰ্ণ!'] },
  // MECHANIC_NAME_LETTER_TRAIN
  mechanicLetterTrain: { en: ['Letter Train'], hi: ['अक्षर ट्रेन'], te: ['అక్షర రైలు'], kn: ['ಅಕ್ಷರ ರೈಲು'], as: ["আখৰৰ ৰে'ল"] },
  // MECHANIC_NAME_LETTER_HUNT
  mechanicLetterHunt: { en: ['Letter Hunt'], hi: ['अक्षर खोज'], te: ['అక్షర వేట'], kn: ['ಅಕ್ಷರ ಬೇಟೆ'], as: ['আখৰ সন্ধান'] },
  // MECHANIC_NAME_LETTER_LAUNCHER
  mechanicLetterLauncher: { en: ['Letter Launcher'], hi: ['अक्षर लॉन्चर'], te: ['అక్షర లాంచర్'], kn: ['ಅಕ್ಷರ ಲಾಂಚರ್'], as: ['আখৰ লঞ্চাৰ'] },
  // MECHANIC_NAME_BARAKHADI (F2 learn steps in hi/te/kn; English F2 uses Letter Train)
  mechanicBarakhadi: { en: ['Barakhadi'], hi: ['बारहखड़ी'], te: ['గుణింతాలు'], kn: ['ಕಾಗುಣಿತ'], as: ['স্বৰচিহ্নযুক্ত আখৰ'] },
  // LISTEN
  barakhadiListen: { en: ['Listen'], hi: ['सुनें'], te: ['వినండి'], kn: ['ಕೇಳಿ'], as: ['শুনক'] },
  // NEXT
  barakhadiNext: { en: ['Next'], hi: ['आगे'], te: ['తదుపరి'], kn: ['ಮುಂದೆ'], as: ['পৰৱৰ্তী'] },
  // LETTER_HUNT_FIND_LETTER
  letterHuntFind: { en: ['Find the letter'], hi: ['अक्षर खोजो'], te: ['అక్షరాన్ని కనుగొనండి'], kn: ['ಅಕ್ಷರವನ್ನು ಹುಡುಕಿ'], as: ['আখৰটো বিচাৰক'] },
  // SPEAK
  letterTrainSpeak: { en: ['Speak'], hi: ['बोलें'], te: ['మాట్లాడండి'], kn: ['ಮಾತನಾಡಿ'], as: ['কওক'] },
  // LETTER_LAUNCHER_MATCH
  launcherMatch: { en: ['Match'], hi: ['मेल खाता है'], te: ['సరిపోతుంది'], kn: ['ಹೊಂದಿಕೆ ಆಗುತ್ತದೆ'], as: ['মিলিছে'] },
  // LETTER_LAUNCHER_NO_MATCH
  launcherNoMatch: { en: ['No match'], hi: ['मेल नहीं खाता'], te: ['సరిపోదు'], kn: ['ಹೊಂದಿಕೆ ಆಗುವುದಿಲ್ಲ'], as: ['মিলা নাই'] },
  // MEMORY_CHALLENGE_REMEMBER
  memoryRemember: { en: ['Remember the sequence'], hi: ['क्रम याद रखो'], te: ['క్రమాన్ని గుర్తుపెట్టుకోండి'], kn: ['ಅನುಕ್ರಮವನ್ನು ನೆನಪಿನಲ್ಲಿಡಿ'], as: ['ক্ৰমটো মনত ৰাখক'] },
  // MEMORY_CHALLENGE_REPEAT
  memoryRepeat: { en: ['Repeat the sequence'], hi: ['क्रम दोहराओ'], te: ['క్రమాన్ని పునరావృతం చేయండి'], kn: ['ಅನುಕ್ರಮವನ್ನು ಪುನರಾವರ್ತಿಸಿ'], as: ['ক্ৰমটো পুনৰাবৃত্তি কৰক'] },
  // MEMORY_CHALLENGE_NEED_PERCENT
  memoryNeedPercent: { en: ['You need at least {percent}% to continue'], hi: ['आगे बढ़ने के लिए कम से कम {percent}% चाहिए'], te: ['కొనసాగడానికి కనీసం {percent}% కావాలి'], kn: ['ಮುಂದುವರಿಯಲು ಕನಿಷ್ಠ {percent}% ಬೇಕು'], as: ['আগবাঢ়িবলৈ আপোনাৰ কমেও {percent}% লাগিব'] },
  // COMMON_CONTINUE / ASSESSMENT_DIALOG_CONTINUE
  gameContinue: { en: ['Continue'], hi: ['जारी रखें'], te: ['కొనసాగించండి'], kn: ['ಮುಂದುವರಿಸಿ'], as: ['আগবাঢ়ক'] },
  // SUCCESS_NEXT_LEVEL
  gameNextLevel: { en: ['Next Level'], hi: ['अगला स्तर'], te: ['తదుపరి స్థాయి'], kn: ['ಮುಂದಿನ ಹಂತ'], as: ['পৰৱৰ্তী লেভেল'] },
  // MAIN_LAYOUT_START_GAME
  gameStart: { en: ['Start Game'], hi: ['गेम शुरू करें'], te: ['గేమ్ ప్రారంభించండి'], kn: ['ಆಟವನ್ನು ಪ್ರಾರಂಭಿಸಿ'], as: ['খেল আৰম্ভ কৰক'] },
  // MAIN_LAYOUT_PRACTICE_ARROW
  gamePractice: { en: ['Practice'], hi: ['प्रैक्टिस'], te: ['సాధన'], kn: ['ಅಭ್ಯಾಸ'], as: ['অভ্যাস কৰক'] },
  // PLAY_AGAIN
  gamePlayAgain: { en: ['Play Again'], hi: ['फिर खेलें'], te: ['మళ్ళీ ఆడు'], kn: ['ಮತ್ತೆ ಆಡು'], as: ['আকৌ খেলক'] },

  // ---- /learn step intro and Mastery M4–M9 (Read Aloud, Self-paced Reading, Showcase) ----
  // Copied from the app's i18n dictionaries (bundle keys in each comment). Trailing "➔" / "🎉"
  // are dropped: labels are matched anywhere in the button or screen text.
  // STEP_INTRO_START
  startStep: { en: ['START {step}'], hi: ['{step} शुरू करें'], te: ['{step} ప్రారంభించండి'], kn: ['{step} ಪ್ರಾರಂಭಿಸಿ'], as: ['{step} আৰম্ভ কৰক'] },
  // MECHANIC_NAME_READ_ALOUD / RAL_STEP_KIND
  masteryReadAloudStep: { en: ['Read Aloud'], hi: ['ज़ोर से पढ़ें', 'ज़ोर से पढ़ना'], te: ['బిగ్గరగా చదవండి', 'గట్టిగా చదవడం'], kn: ['ಗಟ್ಟಿಯಾಗಿ ಓದಿ', 'ಗಟ್ಟಿಯಾಗಿ ಓದು'], as: ['ডাঙৰকৈ পঢ়ক'] },
  // RAL_TIME_TO_READ
  masteryTimeToRead: { en: ['⏱ {seconds}s'], hi: ['⏱ {seconds} सेकंड'], te: ['⏱ {seconds} సెకన్లు'], kn: ['⏱ {seconds} ಸೆಕೆಂಡ್'], as: ['⏱ {seconds} ছেকেণ্ড'] },
  // RAL_TAP_MIC
  masteryTapMic: { en: ['Tap the mic, then read'], hi: ['माइक दबाओ, फिर पढ़ो'], te: ['మైక్ నొక్కి, తర్వాత చదవండి'], kn: ['ಮೈಕ್ ಒತ್ತಿ, ನಂತರ ಓದಿ'], as: ['মাইকত টিপক, তাৰ পিছত পঢ়ক'] },
  // RAL_DONE_READING
  masteryDoneReading: { en: ['Done reading'], hi: ['पढ़ना पूरा'], te: ['చదవడం పూర్తయింది'], kn: ['ಓದಿ ಮುಗಿಯಿತು'], as: ['পঢ়া শেষ'] },
  // RAL_PROMPT_TRY1
  masteryPromptTry1: { en: ['Read this aloud'], hi: ['इसे ज़ोर से पढ़ो'], te: ['దీన్ని గట్టిగా చదవండి'], kn: ['ಇದನ್ನು ಗಟ್ಟಿಯಾಗಿ ಓದಿ'], as: ['ইয়াক ডাঙৰকৈ পঢ়ক'] },
  // RAL_PROMPT_TRY2
  masteryPromptTry2: { en: ['Try once more — watch the red words'], hi: ['एक बार फिर कोशिश करो — लाल शब्दों पर ध्यान दो'], te: ['మరోసారి ప్రయత్నించండి — ఎరుపు పదాలను గమనించండి'], kn: ['ಇನ್ನೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸಿ — ಕೆಂಪು ಪದಗಳನ್ನು ಗಮನಿಸಿ'], as: ['আৰু এবাৰ চেষ্টা কৰক — ৰঙা শব্দবোৰ চাওক'] },
  // RAL_TRY
  masteryTry: { en: ['Try {attempt}'], hi: ['कोशिश {attempt}'], te: ['ప్రయత్నం {attempt}'], kn: ['ಪ್ರಯತ್ನ {attempt}'], as: ['চেষ্টা {attempt}'] },
  // RAL_FINAL_TRY
  masteryFinalTry: { en: ['Final try'], hi: ['आख़िरी कोशिश'], te: ['చివరి ప్రయత్నం'], kn: ['ಕೊನೆಯ ಪ್ರಯತ್ನ'], as: ['শেষ চেষ্টা'] },
  // RAL_NEXT_ARROW / SPR_NEXT
  masteryNext: { en: ['NEXT'], hi: ['आगे'], te: ['తర్వాత'], kn: ['ಮುಂದೆ'], as: ['পৰৱৰ্তী'] },
  // RAL_SUMMARY_CONTINUE / SPR_CONTINUE / RAL_SC_CONTINUE
  masteryContinue: { en: ['CONTINUE'], hi: ['आगे बढ़ो'], te: ['కొనసాగండి'], kn: ['ಮುಂದುವರಿಸಿ'], as: ['আগবাঢ়ক'] },
  // RAL_TRY_AGAIN_ARROW
  masteryTryAgain: { en: ['TRY AGAIN'], hi: ['फिर कोशिश करो'], te: ['మళ్లీ ప్రయత్నించండి'], kn: ['ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ'], as: ['আকৌ চেষ্টা কৰক'] },
  // RAL_READ_ALONG_ARROW
  masteryReadAlong: { en: ['READ ALONG'], hi: ['साथ-साथ पढ़ो'], te: ['కలిసి చదవండి'], kn: ['ಜೊತೆಗೆ ಓದಿ'], as: ['লগে লগে পঢ়ক'] },
  // RAL_NOW_I_READ
  masteryNowIRead: { en: ["NOW I'LL READ"], hi: ['अब मैं पढ़ूँगा'], te: ['ఇప్పుడు నేను చదువుతాను'], kn: ['ಈಗ ನಾನು ಓದುತ್ತೇನೆ'], as: ['এতিয়া মই পঢ়িম'] },
  // RAL_FEEDBACK_EXCELLENT
  masteryExcellent: { en: ['Excellent reading!'], hi: ['बहुत बढ़िया पढ़ा!'], te: ['అద్భుతంగా చదివారు!'], kn: ['ಅದ್ಭುತವಾಗಿ ಓದಿದಿರಿ!'], as: ['অতি উত্তম পঠন!'] },
  // RAL_FEEDBACK_TIMEUP / RAL_SC_TIMEUP_HEART
  masteryTimeUp: { en: ["Time's up! Try a little faster.", "Time's up! You lost a heart."], hi: ['समय खत्म! थोड़ा तेज़ पढ़ने की कोशिश करो।', 'समय खत्म! एक दिल कम हो गया।'], te: ['సమయం అయిపోయింది! కొంచెం వేగంగా చదవడానికి ప్రయత్నించండి.', 'సమయం అయిపోయింది! ఒక హృదయం పోయింది.'], kn: ['ಸಮಯ ಮುಗಿಯಿತು! ಸ್ವಲ್ಪ ವೇಗವಾಗಿ ಓದಲು ಪ್ರಯತ್ನಿಸಿ.', 'ಸಮಯ ಮುಗಿಯಿತು! ಒಂದು ಹೃದಯ ಕಳೆದುಹೋಯಿತು.'], as: ['সময় শেষ! অলপ বেগাই চেষ্টা কৰক।', 'সময় শেষ! আপুনি এটা হৃদয় হেৰুৱালে।'] },
  // RAL_FEEDBACK_NOHEAR
  masteryNoHear: { en: ["We couldn't hear that. Let's try again."], hi: ['हमें सुनाई नहीं दिया। फिर से कोशिश करते हैं।'], te: ['మాకు వినిపించలేదు. మళ్లీ ప్రయత్నిద్దాం.'], kn: ['ನಮಗೆ ಕೇಳಿಸಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸೋಣ.'], as: ['আমি সেইটো শুনিব নোৱাৰিলোঁ। আহক, আকৌ চেষ্টা কৰোঁ।'] },
  // Read Aloud "notHeard" prompt pool A01–A25 (mechanic module, not the i18n tables): after a silent
  // recording the app shows one of these at random instead of RAL_FEEDBACK_NOHEAR.
  masteryNotHeardPrompts: {
    en: ["I didn't quite catch that. Can you say it again?", 'Oops, I missed some words. Please read it once more.', 'My ears missed that one! Can you read it again?', "Hmm, I couldn't hear you clearly. Let's try once more.", 'I think I missed it. Can you read it a little louder?', "Sorry, I didn't hear that well. Please read it again.", 'I listened carefully, but I still missed a few words. Try again?', 'It was a bit hard for me to hear. Read it one more time, please.', 'Can you say that again? I want to hear every word.', "I didn't get all of it. Please read it again, slowly and clearly.", 'Oh! I missed that. Can you read it for me again?', 'My listening was not perfect this time. Please read once more.', "I could not hear the full sentence. Let's try again.", 'Can you come a little closer and read it again?', 'I heard some words, but not all. Please read it again.', 'Let me listen one more time. Go ahead and read!', 'Sorry, my ears got a bit confused. Can you read again?', 'I want to hear your voice clearly. Please read it once more.', 'That was a bit quick for me! Can you read it slowly?', 'I think there was some noise around. Please read it again.', "I'm still learning to listen. Can you help me by reading again?", "Hmm, I didn't hear that properly. One more time, please!", 'Please read it again, nice and loud, so I can hear you.', 'I missed the end of the sentence. Can you read it again?', "Let's try that again. This time I'm listening with full attention!"],
    hi: ['मुझे ठीक से सुनाई नहीं दिया। ज़रा फिर से बोलिए?', 'अरे, मुझसे कुछ शब्द छूट गए। एक बार और पढ़िए ना।', 'मेरे कान यह सुन ही नहीं पाए! फिर से पढ़िए ना?', 'हम्म, मुझे आपकी आवाज़ साफ़ सुनाई नहीं दी। चलिए, एक बार और कोशिश करें।', 'लगता है मुझे ठीक से सुनाई नहीं दिया। थोड़ा ज़ोर से पढ़िए ना?', 'माफ़ कीजिए, मुझे अच्छे से सुनाई नहीं दिया। फिर से पढ़िए।', 'मैंने ध्यान से सुना, फिर भी कुछ शब्द छूट गए। एक बार और पढ़िए?', 'मुझे सुनने में थोड़ी मुश्किल हुई। प्लीज़, एक बार और पढ़िए।', 'फिर से बोलिए ना? मुझे हर शब्द सुनना है।', 'मुझे पूरा सुनाई नहीं दिया। धीरे-धीरे और साफ़-साफ़ फिर से पढ़िए।', 'अरे! यह तो मुझसे छूट गया। मेरे लिए फिर से पढ़िए ना?', 'इस बार मुझसे सुनने में गड़बड़ हो गई। एक बार और पढ़िए।', 'मुझे पूरा वाक्य सुनाई नहीं दिया। चलिए, फिर से कोशिश करें।', 'थोड़ा पास आकर फिर से पढ़िए ना?', 'मुझे कुछ शब्द सुनाई दिए, पर सारे नहीं। फिर से पढ़िए।', 'मुझे एक बार और सुनने दीजिए। चलिए, पढ़िए!', 'सॉरी, मेरे कान थोड़े उलझ गए। फिर से पढ़िए ना?', 'मुझे आपकी आवाज़ साफ़ सुननी है। एक बार और पढ़िए।', 'यह मेरे लिए थोड़ा तेज़ था! धीरे-धीरे पढ़िए ना?', 'लगता है आसपास कुछ शोर था। फिर से पढ़िए।', 'मुझे अभी सुनना और सीखना है। फिर से पढ़कर मेरी मदद कीजिए ना?', 'हम्म, यह मुझे ठीक से सुनाई नहीं दिया। प्लीज़, एक बार और!', 'फिर से पढ़िए, अच्छी ज़ोरदार आवाज़ में, ताकि मैं सुन सकूँ।', 'वाक्य का आख़िरी हिस्सा मुझसे छूट गया। फिर से पढ़िए ना?', 'चलिए, फिर से करते हैं। इस बार मेरा पूरा ध्यान आप पर है!'],
    te: ['నాకు సరిగ్గా వినిపించలేదు. మళ్ళీ ఒకసారి చెప్తారా?', 'అయ్యో, కొన్ని పదాలు నేను వినలేకపోయాను. ఇంకోసారి చదవండి.', 'నా చెవులకు ఇది అందలేదు! మళ్ళీ చదువుతారా?', 'హ్మ్, మీ గొంతు నాకు స్పష్టంగా వినిపించలేదు. ఇంకోసారి ప్రయత్నిద్దాం.', 'నేను సరిగ్గా వినలేదనుకుంటా. కొంచెం గట్టిగా చదువుతారా?', 'క్షమించండి, నాకు బాగా వినిపించలేదు. మళ్ళీ చదవండి.', 'నేను శ్రద్ధగా విన్నాను, కానీ కొన్ని పదాలు తప్పిపోయాయి. మళ్ళీ చదువుతారా?', 'నాకు వినడం కొంచెం కష్టమైంది. దయచేసి ఇంకోసారి చదవండి.', 'మళ్ళీ చెప్తారా? నాకు ప్రతి పదం వినాలని ఉంది.', 'నాకు మొత్తం వినిపించలేదు. నెమ్మదిగా, స్పష్టంగా మళ్ళీ చదవండి.', 'అరె! ఇది నేను మిస్ అయ్యాను. నా కోసం మళ్ళీ చదువుతారా?', 'ఈసారి నేను సరిగ్గా వినలేకపోయాను. ఇంకోసారి చదవండి.', 'నాకు పూర్తి వాక్యం వినిపించలేదు. మళ్ళీ ప్రయత్నిద్దాం.', 'కొంచెం దగ్గరకి వచ్చి మళ్ళీ చదువుతారా?', 'నాకు కొన్ని పదాలు వినిపించాయి, కానీ అన్నీ కాదు. మళ్ళీ చదవండి.', 'నన్ను ఇంకోసారి విననివ్వండి. చదవండి మరి!', 'సారీ, నా చెవులు కొంచెం తికమకపడ్డాయి. మళ్ళీ చదువుతారా?', 'మీ గొంతు నాకు స్పష్టంగా వినాలని ఉంది. ఇంకోసారి చదవండి.', 'ఇది నాకు కొంచెం వేగంగా ఉంది! నెమ్మదిగా చదువుతారా?', 'చుట్టూ ఏదో శబ్దం ఉన్నట్టుంది. మళ్ళీ చదవండి.', 'నేను ఇంకా వినడం నేర్చుకుంటున్నాను. మళ్ళీ చదివి నాకు సాయం చేస్తారా?', 'హ్మ్, ఇది నాకు సరిగ్గా వినిపించలేదు. ప్లీజ్, ఇంకోసారి!', 'నాకు వినిపించేలా, బాగా గట్టిగా మళ్ళీ చదవండి.', 'వాక్యం చివరి భాగం నాకు వినిపించలేదు. మళ్ళీ చదువుతారా?', 'మళ్ళీ చేద్దాం. ఈసారి నేను పూర్తి శ్రద్ధతో వింటాను!'],
    kn: ['ನನಗೆ ಸರಿಯಾಗಿ ಕೇಳಿಸಲಿಲ್ಲ. ಇನ್ನೊಮ್ಮೆ ಹೇಳುತ್ತೀರಾ?', 'ಅಯ್ಯೋ, ಕೆಲವು ಪದಗಳು ನನಗೆ ಕೇಳಿಸಲಿಲ್ಲ. ಇನ್ನೊಮ್ಮೆ ಓದಿ.', 'ನನ್ನ ಕಿವಿಗೆ ಇದು ಸರಿಯಾಗಿ ಬೀಳಲಿಲ್ಲ! ಮತ್ತೆ ಓದುತ್ತೀರಾ?', 'ಹ್ಮ್, ನಿಮ್ಮ ಧ್ವನಿ ನನಗೆ ಸ್ಪಷ್ಟವಾಗಿ ಕೇಳಿಸಲಿಲ್ಲ. ಇನ್ನೊಮ್ಮೆ ಪ್ರಯತ್ನಿಸೋಣ.', 'ನಾನು ಸರಿಯಾಗಿ ಕೇಳಿಸಿಕೊಳ್ಳಲಿಲ್ಲ ಅನ್ಸುತ್ತೆ. ಸ್ವಲ್ಪ ಜೋರಾಗಿ ಓದುತ್ತೀರಾ?', 'ಕ್ಷಮಿಸಿ, ನನಗೆ ಚೆನ್ನಾಗಿ ಕೇಳಿಸಲಿಲ್ಲ. ಮತ್ತೆ ಓದಿ.', 'ನಾನು ಗಮನವಿಟ್ಟು ಕೇಳಿದೆ, ಆದರೂ ಕೆಲವು ಪದಗಳು ತಪ್ಪಿಹೋದವು. ಮತ್ತೆ ಓದುತ್ತೀರಾ?', 'ನನಗೆ ಕೇಳಿಸಿಕೊಳ್ಳೋದು ಸ್ವಲ್ಪ ಕಷ್ಟ ಆಯ್ತು. ದಯವಿಟ್ಟು ಇನ್ನೊಮ್ಮೆ ಓದಿ.', 'ಮತ್ತೆ ಹೇಳುತ್ತೀರಾ? ನನಗೆ ಪ್ರತಿಯೊಂದು ಪದವನ್ನೂ ಕೇಳಬೇಕು.', 'ನನಗೆ ಪೂರ್ತಿ ಕೇಳಿಸಲಿಲ್ಲ. ನಿಧಾನವಾಗಿ, ಸ್ಪಷ್ಟವಾಗಿ ಮತ್ತೆ ಓದಿ.', 'ಓಹ್! ಇದು ನನಗೆ ತಪ್ಪಿಹೋಯ್ತು. ನನಗಾಗಿ ಮತ್ತೆ ಓದುತ್ತೀರಾ?', 'ಈ ಸಲ ನಾನು ಸರಿಯಾಗಿ ಕೇಳಿಸಿಕೊಳ್ಳಲಿಲ್ಲ. ಇನ್ನೊಮ್ಮೆ ಓದಿ.', 'ನನಗೆ ಪೂರ್ತಿ ವಾಕ್ಯ ಕೇಳಿಸಲಿಲ್ಲ. ಮತ್ತೆ ಪ್ರಯತ್ನಿಸೋಣ.', 'ಸ್ವಲ್ಪ ಹತ್ತಿರ ಬಂದು ಮತ್ತೆ ಓದುತ್ತೀರಾ?', 'ನನಗೆ ಕೆಲವು ಪದಗಳು ಕೇಳಿಸಿದವು, ಆದರೆ ಎಲ್ಲವೂ ಅಲ್ಲ. ಮತ್ತೆ ಓದಿ.', 'ನಾನು ಇನ್ನೊಮ್ಮೆ ಕೇಳುತ್ತೇನೆ. ಓದಿ ನೋಡೋಣ!', 'ಸಾರಿ, ನನ್ನ ಕಿವಿಗಳು ಸ್ವಲ್ಪ ಗೊಂದಲಕ್ಕೆ ಬಿದ್ದವು. ಮತ್ತೆ ಓದುತ್ತೀರಾ?', 'ನಿಮ್ಮ ಧ್ವನಿಯನ್ನು ಸ್ಪಷ್ಟವಾಗಿ ಕೇಳಬೇಕು. ಇನ್ನೊಮ್ಮೆ ಓದಿ.', 'ಇದು ನನಗೆ ಸ್ವಲ್ಪ ವೇಗವಾಗಿತ್ತು! ನಿಧಾನವಾಗಿ ಓದುತ್ತೀರಾ?', 'ಸುತ್ತಮುತ್ತ ಏನೋ ಗದ್ದಲ ಇದ್ದಂತಿದೆ. ಮತ್ತೆ ಓದಿ.', 'ನಾನು ಇನ್ನೂ ಕೇಳಿಸಿಕೊಳ್ಳೋದನ್ನು ಕಲಿಯುತ್ತಿದ್ದೇನೆ. ಮತ್ತೆ ಓದಿ ನನಗೆ ಸಹಾಯ ಮಾಡುತ್ತೀರಾ?', 'ಹ್ಮ್, ಇದು ನನಗೆ ಸರಿಯಾಗಿ ಕೇಳಿಸಲಿಲ್ಲ. ಪ್ಲೀಸ್, ಇನ್ನೊಮ್ಮೆ!', 'ನನಗೆ ಕೇಳಿಸುವ ಹಾಗೆ, ಚೆನ್ನಾಗಿ ಜೋರಾಗಿ ಮತ್ತೆ ಓದಿ.', 'ವಾಕ್ಯದ ಕೊನೆಯ ಭಾಗ ನನಗೆ ಕೇಳಿಸಲಿಲ್ಲ. ಮತ್ತೆ ಓದುತ್ತೀರಾ?', 'ಮತ್ತೆ ಮಾಡೋಣ. ಈ ಸಲ ನಾನು ಪೂರ್ತಿ ಗಮನವಿಟ್ಟು ಕೇಳುತ್ತೇನೆ!'],
    as: ['মই ঠিকমতে শুনিব নোৱাৰিলোঁ। আপুনি আকৌ এবাৰ কব পাৰিবনে?', 'ইস্, মই কিছুমান শব্দ শুনিব নোৱাৰিলোঁ। অনুগ্ৰহ কৰি আৰু এবাৰ পঢ়ক।', 'মোৰ কাণে সেইটো শুনা নাপালে! আপুনি আকৌ পঢ়িব পাৰিবনে?', 'হুম্, মই আপোনাক স্পষ্টকৈ শুনিব নোৱাৰিলোঁ। আহক, আৰু এবাৰ চেষ্টা কৰোঁ।', 'মই হয়তো সেইটো শুনা নাপালোঁ। আপুনি অলপ ডাঙৰকৈ পঢ়িব পাৰিবনে?', 'ক্ষমা কৰিব, মই ভালকৈ শুনিব নোৱাৰিলোঁ। অনুগ্ৰহ কৰি আকৌ পঢ়ক।', 'মই মনোযোগেৰে শুনিলোঁ, তথাপি কেইটামান শব্দ শুনা নাপালোঁ। আকৌ চেষ্টা কৰিবনে?', "মোৰ শুনিবলৈ অলপ অসুবিধা হ'ল। অনুগ্ৰহ কৰি আৰু এবাৰ পঢ়ক।", 'আপুনি সেইটো আকৌ কব পাৰিবনে? মই প্ৰতিটো শব্দ শুনিব বিচাৰোঁ।', 'মই সকলোখিনি শুনা নাপালোঁ। অনুগ্ৰহ কৰি লাহে লাহে আৰু স্পষ্টকৈ আকৌ পঢ়ক।', "অ'! মই সেইটো শুনা নাপালোঁ। আপুনি মোৰ বাবে আকৌ পঢ়িব পাৰিবনে?", 'এইবাৰ মোৰ শুনা সম্পূৰ্ণ ঠিক নাছিল। অনুগ্ৰহ কৰি আৰু এবাৰ পঢ়ক।', 'মই সম্পূৰ্ণ বাক্যটো শুনিব নোৱাৰিলোঁ। আহক, আকৌ চেষ্টা কৰোঁ।', 'আপুনি অলপ ওচৰলৈ আহি আকৌ পঢ়িব পাৰিবনে?', 'মই কিছুমান শব্দ শুনিলোঁ, কিন্তু সকলো নহয়। অনুগ্ৰহ কৰি আকৌ পঢ়ক।', 'মোক আৰু এবাৰ শুনিবলৈ দিয়ক। আগবাঢ়ক, পঢ়ক!', 'ক্ষমা কৰিব, মোৰ কাণ অলপ ধন্ধত পৰিল। আপুনি আকৌ পঢ়িব পাৰিবনে?', 'মই আপোনাৰ মাত স্পষ্টকৈ শুনিব বিচাৰোঁ। অনুগ্ৰহ কৰি আৰু এবাৰ পঢ়ক।', 'সেয়া মোৰ বাবে অলপ বেছি বেগী আছিল! আপুনি লাহে লাহে পঢ়িব পাৰিবনে?', 'মোৰ ধাৰণা, চাৰিওফালে কিছু কোলাহল আছিল। অনুগ্ৰহ কৰি আকৌ পঢ়ক।', 'মই এতিয়াও শুনিবলৈ শিকি আছোঁ। আপুনি আকৌ পঢ়ি মোক সহায় কৰিব পাৰিবনে?', 'হুম্, মই সেইটো ঠিকমতে শুনা নাপালোঁ। অনুগ্ৰহ কৰি আৰু এবাৰ!', 'অনুগ্ৰহ কৰি আকৌ পঢ়ক, ভালকৈ ডাঙৰকৈ, যাতে মই আপোনাক শুনিব পাৰোঁ।', 'বাক্যটোৰ শেষৰ অংশ মই শুনা নাপালোঁ। আপুনি আকৌ পঢ়িব পাৰিবনে?', 'আহক, আকৌ চেষ্টা কৰোঁ। এইবাৰ মই সম্পূৰ্ণ মনোযোগেৰে শুনি আছোঁ!'],
  },
  // COMMON_DEMO (the "💡 Demo" chip that replaces the "n / 10" counter on a demo item)
  masteryDemo: { en: ['Demo'], hi: ['डेमो'], te: ['డెమో'], kn: ['ಡೆಮೊ'], as: ["ডেম'"] },
  // ASR_HEARD_NOTHING: M4–M9 toast when the take is silent or under 1.5 s (not scored, attempt not used)
  masteryHeardNothing: { en: ["We didn't hear you. Tap the mic and say it again."], hi: ["हमें तुम्हारी आवाज़ सुनाई नहीं दी। माइक दबाओ और फिर से बोलो।"], te: ["మీ మాట మాకు వినిపించలేదు. మైక్ నొక్కి మళ్ళీ చెప్పండి."], kn: ["ನಿಮ್ಮ ಧ್ವನಿ ನಮಗೆ ಕೇಳಿಸಲಿಲ್ಲ. ಮೈಕ್ ಒತ್ತಿ ಮತ್ತೆ ಹೇಳಿ."], as: ["আমি তোমাৰ মাত শুনা নাপালোঁ। মাইকত টিপি আকৌ কোৱা।"] },
  // RAL_SUMMARY_READ_WELL
  masteryPiecesReadWell: { en: ['pieces read well'], hi: ['अंश अच्छे से पढ़े'], te: ['భాగాలు బాగా చదివారు'], kn: ['ತುಣುಕುಗಳನ್ನು ಚೆನ್ನಾಗಿ ಓದಿದ್ದು'], as: ["অংশ ভালকৈ পঢ়া হ'ল"] },
  // SPR_START
  selfPacedStart: { en: ['START'], hi: ['शुरू करो'], te: ['ప్రారంభించండి'], kn: ['ಪ್ರಾರಂಭಿಸಿ'], as: ['আৰম্ভ কৰক'] },
  // SPEED_ROUND_START: the "Speed round!" intro button (hi differs from SPR_START: शुरू करें vs शुरू करो)
  speedRoundStart: { en: ["Start"], hi: ["शुरू करें"], te: ["ప్రారంభించండి"], kn: ["ಪ್ರಾರಂಭಿಸಿ"], as: ["আৰম্ভ কৰক"] },
  // SPR_FINISH
  selfPacedFinish: { en: ['FINISH'], hi: ['पूरा करो'], te: ['ముగించండి'], kn: ['ಮುಗಿಸಿ'], as: ['শেষ কৰক'] },
  // SPR_HINT_WORD / SPR_HINT_GROUP
  // SPR_HINT_* — the 3rd entry is the UAT (Dec 2026) audio-led version: "Listen and follow each word · tap to pause".
  selfPacedHint: { en: ['Tap to see each word · read it, then tap again', 'Tap to see each group of words · read it, then tap again', 'Listen and follow each word · tap to pause'], hi: ['हर शब्द देखने के लिए टैप करो · उसे पढ़ो, फिर दोबारा टैप करो', 'शब्दों का हर समूह देखने के लिए टैप करो · उसे पढ़ो, फिर दोबारा टैप करो', 'सुनो और हर शब्द के साथ चलो · रोकने के लिए टैप करो'], te: ['ప్రతి పదాన్ని చూడటానికి ట్యాప్ చేయండి · దాన్ని చదివి, మళ్లీ ట్యాప్ చేయండి', 'ప్రతి పదాల సమూహాన్ని చూడటానికి ట్యాప్ చేయండి · దాన్ని చదివి, మళ్లీ ట్యాప్ చేయండి', 'విని ప్రతి పదాన్ని అనుసరించండి · ఆపడానికి ట్యాప్ చేయండి'], kn: ['ಪ್ರತಿ ಪದವನ್ನು ನೋಡಲು ಟ್ಯಾಪ್ ಮಾಡಿ · ಅದನ್ನು ಓದಿ, ನಂತರ ಮತ್ತೆ ಟ್ಯಾಪ್ ಮಾಡಿ', 'ಪ್ರತಿ ಪದ ಗುಂಪನ್ನು ನೋಡಲು ಟ್ಯಾಪ್ ಮಾಡಿ · ಅದನ್ನು ಓದಿ, ನಂತರ ಮತ್ತೆ ಟ್ಯಾಪ್ ಮಾಡಿ', 'ಕೇಳಿ ಮತ್ತು ಪ್ರತಿ ಪದವನ್ನು ಅನುಸರಿಸಿ · ನಿಲ್ಲಿಸಲು ಟ್ಯಾಪ್ ಮಾಡಿ'], as: ['প্ৰতিটো শব্দ চাবলৈ টিপক · ইয়াক পঢ়ক, তাৰ পিছত আকৌ টিপক', 'প্ৰতিটো শব্দৰ গোট চাবলৈ টিপক · ইয়াক পঢ়ক, তাৰ পিছত আকৌ টিপক', 'শুনা আৰু প্ৰতিটো শব্দ অনুসৰণ কৰা · ৰখাবলৈ টিপা'] },
  // SPR_QUESTION
  selfPacedQuestion: { en: ['Did you see this word in the text?'], hi: ['क्या तुमने यह शब्द पाठ में देखा?'], te: ['ఈ పదాన్ని పాఠంలో చూశారా?'], kn: ['ಈ ಪದವನ್ನು ಪಠ್ಯದಲ್ಲಿ ನೋಡಿದ್ದೀರಾ?'], as: ['আপুনি এই শব্দটো পাঠত দেখিছিলনে?'] },
  // SPR_YES
  selfPacedYes: { en: ['YES'], hi: ['हाँ'], te: ['అవును'], kn: ['ಹೌದು'], as: ['হয়'] },
  // SPR_NO
  selfPacedNo: { en: ['NO'], hi: ['नहीं'], te: ['కాదు'], kn: ['ಇಲ್ಲ'], as: ['নহয়'] },
  // SPR_CORRECT
  selfPacedCorrect: { en: ['Correct'], hi: ['सही'], te: ['సరైనది'], kn: ['ಸರಿ'], as: ['শুদ্ধ'] },
  // SPR_SUMMARY_ANSWERED_RIGHT
  selfPacedAnsweredRight: { en: ['questions answered right'], hi: ['सवालों के सही जवाब'], te: ['ప్రశ్నలకు సరైన సమాధానాలు'], kn: ['ಪ್ರಶ್ನೆಗಳಿಗೆ ಸರಿಯಾದ ಉತ್ತರ'], as: ["প্ৰশ্নৰ শুদ্ধ উত্তৰ দিয়া হ'ল"] },
  // RAL_SC_HEARTS_LEFT
  showcaseHeartsLeft: { en: ['{count} hearts left'], hi: ['{count} दिल बाकी'], te: ['{count} హృదయాలు మిగిలాయి'], kn: ['{count} ಹೃದಯಗಳು ಉಳಿದಿವೆ'], as: ['{count}টা হৃদয় বাকী'] },
  // RAL_SC_MISS_HEART / RAL_SC_TIMEUP_HEART / RAL_SC_LAST_HEART
  showcaseLostHeart: { en: ['Not quite. You lost a heart.', "Time's up! You lost a heart.", 'That was your last heart.'], hi: ['थोड़ा और। एक दिल कम हो गया।', 'समय खत्म! एक दिल कम हो गया।', 'यह आपका आखिरी दिल था।'], te: ['ఇంకొంచెం. ఒక హృదయం పోయింది.', 'సమయం అయిపోయింది! ఒక హృదయం పోయింది.', 'అది మీ చివరి హృదయం.'], kn: ['ಇನ್ನೂ ಸ್ವಲ್ಪ. ಒಂದು ಹೃದಯ ಕಳೆದುಹೋಯಿತು.', 'ಸಮಯ ಮುಗಿಯಿತು! ಒಂದು ಹೃದಯ ಕಳೆದುಹೋಯಿತು.', 'ಅದು ನಿಮ್ಮ ಕೊನೆಯ ಹೃದಯವಾಗಿತ್ತು.'], as: ['ঠিক নহয়। আপুনি এটা হৃদয় হেৰুৱালে।', 'সময় শেষ! আপুনি এটা হৃদয় হেৰুৱালে।', 'সেইটো আপোনাৰ শেষ হৃদয় আছিল।'] },
  // RAL_SC_PASSED
  showcasePassed: { en: ['{step} passed!'], hi: ['{step} पास!'], te: ['{step} పాస్!'], kn: ['{step} ಪಾಸ್!'], as: ['{step} উত্তীৰ্ণ!'] },
  // RAL_SC_NOT_YET
  showcaseNotYet: { en: ['{step} not quite yet'], hi: ['{step} अभी नहीं'], te: ['{step} ఇంకా కాలేదు'], kn: ['{step} ಇನ್ನೂ ಆಗಿಲ್ಲ'], as: ['{step} এতিয়ালৈকে হোৱা নাই'] },
  // MILESTONE_COMPLETE_TITLE
  milestoneComplete: { en: ['Milestone {number} Complete!'], hi: ['माइलस्टोन {number} पूरा हुआ!'], te: ['మైలురాయి {number} పూర్తయింది!'], kn: ['ಮೈಲಿಗಲ್ಲು {number} ಪೂರ್ಣಗೊಂಡಿದೆ!'], as: ['মাইলষ্টোন {number} সম্পূৰ্ণ!'] },
  // MILESTONE_COMPLETE_RETURN
  returnToRoadmap: { en: ['RETURN TO ROADMAP'], hi: ['रोडमैप पर वापस जाओ'], te: ['రోడ్‌మ్యాప్‌కు తిరిగి వెళ్ళండి'], kn: ['ರೋಡ್‌ಮ್ಯಾಪ್‌ಗೆ ಹಿಂತಿರುಗಿ'], as: ['ৰোডমেপলৈ উভতি যাওক'] },
  // RESULT_LOAD_FAILED (the app's message when a result cannot be fetched)
  resultLoadFailed: { en: ["We couldn't get your result. Please try again."], hi: ['आपका परिणाम नहीं मिल सका। कृपया फिर से प्रयास करें।'], te: ['మీ ఫలితం పొందలేకపోయాం. దయచేసి మళ్లీ ప్రయత్నించండి.'], kn: ['ನಿಮ್ಮ ಫಲಿತಾಂಶ ಪಡೆಯಲು ಆಗಲಿಲ್ಲ. ದಯವಿಟ್ಟು ಪುನಃ ಪ್ರಯತ್ನಿಸಿ.'], as: ['আমি আপোনাৰ ফলাফল আনিব নোৱাৰিলোঁ। অনুগ্ৰহ কৰি পুনৰ চেষ্টা কৰক।'] },
  // ALL_MILESTONES_COMPLETE_TITLE (course-complete screen after M9, when the app renders it)
  // ALL_MILESTONES_COMPLETE_TITLE: axl-test wording first, then the UAT build's ("… completed all levels!").
  allMilestonesComplete: {
    en: ['You finished every milestone!', 'Congratulations, you have completed all levels!'],
    hi: ['तुमने सभी माइलस्टोन पूरे कर लिए!', 'बधाई हो, तुमने सभी लेवल पूरे कर लिए!'],
    te: ['మీరు అన్ని మైలురాళ్ళు పూర్తి చేశారు!', 'అభినందనలు, మీరు అన్ని స్థాయిలు పూర్తి చేశారు!'],
    kn: ['ನೀವು ಎಲ್ಲಾ ಮೈಲಿಗಲ್ಲುಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಿದ್ದೀರಿ!', 'ಅಭಿನಂದನೆಗಳು, ನೀವು ಎಲ್ಲಾ ಹಂತಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಿದ್ದೀರಿ!'],
    as: ['অভিনন্দন, তুমি সকলো স্তৰ সম্পূৰ্ণ কৰিলা!'],
  },
  // HURRAY
  hurray: { en: ['Hurray!!!'], hi: ['शाबाश!!!'], te: ['అభినందనలు!!!'], kn: ['ಅಭಿನಂದನೆಗಳು!!!'], as: ['বঢ়িয়া!!!'] },
} satisfies Record<string, Partial<Record<LangCode, string[]>> & { englishOnly?: boolean }>;
