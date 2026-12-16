import { Language, HealthTopic } from '../types';

export interface TranslationStrings {
  appTitle: string;
  appSubtitle: string;
  aiActive: string;
  offlineMode: string;
  nearbyHospitals: string;
  findHospitalsBtn: string;
  symptomChecker: string;
  newChat: string;
  commonTopics: string;
  clickTopicHint: string;
  emergencyTitle: string;
  emergencyDesc: string;
  crisisLifeline: string;
  medicalDisclaimerTitle: string;
  medicalDisclaimerText: string;
  chatPlaceholder: string;
  inputHelpText: string;
  symptomGuideTitle: string;
  symptomGuideSubtitle: string;
  symptomGuideDismiss: string;
  symptomGuideFooter: string;
  welcomeGreeting: string;
  onlineStatus: string;
  typingText: string;
  hospitalModalTitle: string;
  hospitalModalSubtitle: string;
  detectLocationBtn: string;
  detectingLocation: string;
  locationPermissionDenied: string;
  searchCityPlaceholder: string;
  searchBtn: string;
  filterAll: string;
  filterEmergency: string;
  filterGovernment: string;
  filterPrivate: string;
  getDirections: string;
  callHospital: string;
  openGoogleMaps: string;
  emergencyHelplines: string;
  nationalEmergency: string;
  ambulance: string;
  teleManas: string;
  distanceAway: string;
  open24x7Badge: string;
  noHospitalsFound: string;
  askingAIAboutHospital: string;
  authSignInTitle: string;
  authSignUpTitle: string;
  authSubtitle: string;
  authSignInTab: string;
  authSignUpTab: string;
  authNameLabel: string;
  authNamePlaceholder: string;
  authEmailLabel: string;
  authEmailPlaceholder: string;
  authPasswordLabel: string;
  authPasswordPlaceholder: string;
  authSignInBtn: string;
  authSignUpBtn: string;
  authSigningIn: string;
  authCreatingAccount: string;
  authSignOut: string;
  authSecurityBadge: string;
  topics: HealthTopic[];
  quickSymptoms: { label: string; prompt: string }[];
}

export const languages: { code: Language; name: string; nativeName: string; flag: string }[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', flag: '🇮🇳' },
];

export const translations: Record<Language, TranslationStrings> = {
  en: {
    appTitle: 'Public Health Shield',
    appSubtitle: 'AI-Powered Health Information Assistant',
    aiActive: 'Gemini AI Active',
    offlineMode: 'Offline Knowledge Base',
    nearbyHospitals: 'Nearby Hospitals',
    findHospitalsBtn: 'Find Hospitals',
    symptomChecker: 'Symptom Checker',
    newChat: 'New conversation',
    commonTopics: 'Common Health Topics',
    clickTopicHint: 'Click a topic to start a conversation',
    emergencyTitle: 'Emergency?',
    emergencyDesc: 'For medical emergencies, call 112 / 108 immediately.',
    crisisLifeline: 'Crisis Helpline: 14416 (Tele-MANAS)',
    medicalDisclaimerTitle: 'Medical Disclaimer:',
    medicalDisclaimerText: 'Health Shield AI provides general health information for educational purposes only. This is NOT a substitute for professional medical advice, diagnosis, or treatment. In emergencies, call 112 or 108 immediately.',
    chatPlaceholder: 'Ask about symptoms, conditions, medications, or nearby hospitals...',
    inputHelpText: 'Press Enter to send • Shift+Enter for new line',
    symptomGuideTitle: 'Symptom Checker Guide',
    symptomGuideSubtitle: 'Select a symptom or type your own question below',
    symptomGuideDismiss: 'Dismiss',
    symptomGuideFooter: 'This checker provides general guidance only. Always consult a physician for diagnosis.',
    welcomeGreeting: "Hello! I'm **Health Shield AI**, your multilingual public health assistant.\n\nI can help you with:\n- Symptoms & disease awareness (Flu, Diabetes, Heart Disease, etc.)\n- Prevention & healthy lifestyle tips\n- Locating nearby hospitals and emergency care\n- Guidance on when to seek urgent medical attention\n\n*How can I assist you with your health today?*",
    onlineStatus: 'Online • Multilingual AI',
    typingText: 'Health Shield AI is thinking...',
    hospitalModalTitle: 'Nearby Hospitals & Emergency Facilities',
    hospitalModalSubtitle: 'Real-time healthcare facility locator based on your location',
    detectLocationBtn: 'Use My Current Location',
    detectingLocation: 'Acquiring GPS coordinates...',
    locationPermissionDenied: 'Location access was denied. You can search by entering your city name below.',
    searchCityPlaceholder: 'Enter area, city, or pincode (e.g. 560034, Indiranagar, Andheri West)...',
    searchBtn: 'Search',
    filterAll: 'All Facilities',
    filterEmergency: '24/7 Emergency',
    filterGovernment: 'Government',
    filterPrivate: 'Private',
    getDirections: 'Get Directions',
    callHospital: 'Call Emergency',
    openGoogleMaps: 'Open in Google Maps',
    emergencyHelplines: 'Emergency Helplines (India)',
    nationalEmergency: 'National Emergency: 112',
    ambulance: 'Ambulance: 108',
    teleManas: 'Tele-MANAS (Mental Health): 14416',
    distanceAway: 'away',
    open24x7Badge: '24/7 Emergency',
    noHospitalsFound: 'No hospitals found for this area. Try searching for a nearby major city.',
    askingAIAboutHospital: 'Tell me more about medical services at',
    topics: [
      { id: 'flu', title: 'Flu & Influenza', icon: 'Thermometer', description: 'Symptoms, prevention & care', prompt: 'Tell me about the flu (influenza): symptoms, prevention, and treatment.' },
      { id: 'diabetes', title: 'Diabetes Management', icon: 'Droplets', description: 'Type 1, Type 2 & blood sugar', prompt: 'Tell me about diabetes: types, symptoms, diet, and management.' },
      { id: 'mental-health', title: 'Mental Health & Wellness', icon: 'Brain', description: 'Anxiety, depression & stress', prompt: 'Tell me about mental health support for anxiety, depression, and stress management.' },
      { id: 'heart', title: 'Heart & Cardiovascular', icon: 'Heart', description: 'Blood pressure & heart health', prompt: 'Tell me about heart disease: early warning signs, risk factors, and prevention.' },
      { id: 'covid', title: 'COVID-19 Awareness', icon: 'Activity', description: 'Current variants & guidelines', prompt: 'Tell me about COVID-19: current symptoms, prevention, and safety guidelines.' },
      { id: 'nutrition', title: 'Healthy Diet & Nutrition', icon: 'Leaf', description: 'Balanced meals & vitality', prompt: 'Give me practical guidelines for a balanced, healthy daily diet.' },
      { id: 'allergies', title: 'Allergies & Asthma', icon: 'Wind', description: 'Triggers, inhalers & relief', prompt: 'Tell me about common allergies and asthma: symptoms, triggers, and relief measures.' },
      { id: 'sleep', title: 'Sleep Health & Rest', icon: 'Moon', description: 'Overcoming insomnia & apnea', prompt: 'Tell me about sleep health: how much sleep is needed and natural tips for better rest.' },
    ],
    quickSymptoms: [
      { label: 'Fever & Chills', prompt: 'I have a fever and chills. What could cause this and what home care steps should I follow?' },
      { label: 'Chest Pain or Tightness', prompt: 'I have chest pain or tightness. When is chest pain an immediate emergency?' },
      { label: 'Shortness of Breath', prompt: 'I have trouble breathing or shortness of breath. What are the common causes?' },
      { label: 'Severe Headache', prompt: 'I have a sudden severe headache. What are the warning signs to look out for?' },
      { label: 'High Blood Sugar Signs', prompt: 'What are the main warning signs of high blood sugar or undiagnosed diabetes?' },
      { label: 'Persistent Cough', prompt: 'I have a persistent cough lasting over two weeks. What could it be?' },
    ],
    authSignInTitle: 'Welcome back',
    authSignUpTitle: 'Create your account',
    authSubtitle: 'Your personal companion for AI disease awareness, symptom guidance & nearby emergency care',
    authSignInTab: 'Sign In',
    authSignUpTab: 'Create Account',
    authNameLabel: 'Full Name',
    authNamePlaceholder: 'Enter your full name',
    authEmailLabel: 'Email Address',
    authEmailPlaceholder: 'you@example.com',
    authPasswordLabel: 'Password',
    authPasswordPlaceholder: 'Minimum 6 characters',
    authSignInBtn: 'Sign In',
    authSignUpBtn: 'Create Account',
    authSigningIn: 'Signing in...',
    authCreatingAccount: 'Creating account...',
    authSignOut: 'Sign Out',
    authSecurityBadge: 'Private & Encrypted Health Access',
  },

  hi: {
    appTitle: 'पब्लिक हेल्थ शील्ड',
    appSubtitle: 'एआई-संचालित जन स्वास्थ्य सूचना सहायक',
    aiActive: 'जेमिनी एआई सक्रिय',
    offlineMode: 'ऑफ़लाइन ज्ञान कोष',
    nearbyHospitals: 'निकटतम अस्पताल',
    findHospitalsBtn: 'अस्पताल खोजें',
    symptomChecker: 'लक्षण जांच',
    newChat: 'नई बातचीत',
    commonTopics: 'प्रमुख स्वास्थ्य विषय',
    clickTopicHint: 'चर्चा शुरू करने के लिए किसी विषय पर क्लिक करें',
    emergencyTitle: 'आपातकालीन सहायता?',
    emergencyDesc: 'चिकित्सा आपात स्थिति में तुरंत 112 या 108 पर कॉल करें।',
    crisisLifeline: 'मानसिक स्वास्थ्य हेल्पलाइन: 14416 (Tele-MANAS)',
    medicalDisclaimerTitle: 'चिकित्सा अस्वीकरण:',
    medicalDisclaimerText: 'हेल्थ शील्ड एआई केवल सामान्य स्वास्थ्य शिक्षा प्रदान करता है। यह पेशेवर चिकित्सा सलाह, निदान या उपचार का विकल्प नहीं है। गंभीर स्थिति में तुरंत 112 या 108 पर संपर्क करें।',
    chatPlaceholder: 'लक्षणों, बीमारियों, दवाओं या नजदीकी अस्पतालों के बारे में पूछें...',
    inputHelpText: 'भेजने के लिए Enter दबाएं • नई लाइन के लिए Shift+Enter दबाएं',
    symptomGuideTitle: 'लक्षण जांच मार्गदर्शिका',
    symptomGuideSubtitle: 'नीचे दिए गए लक्षण चुनें या अपना प्रश्न टाइप करें',
    symptomGuideDismiss: 'हटाएं',
    symptomGuideFooter: 'यह जांच केवल सामान्य मार्गदर्शन के लिए है। निदान के लिए हमेशा डॉक्टर से परामर्श लें।',
    welcomeGreeting: "नमस्ते! मैं **हेल्थ शील्ड एआई** हूँ, आपका बहुभाषी स्वास्थ्य सहायक।\n\nमैं आपकी सहायता कर सकता हूँ:\n- सामान्य बीमारियों और लक्षणों की जानकारी (फ्लू, मधुमेह, हृदय रोग, आदि)\n- रोकथाम और स्वस्थ जीवनशैली के उपाय\n- निकटतम अस्पताल और आपातकालीन सेवाओं की खोज\n- डॉक्टर से कब संपर्क करना चाहिए, इसका मार्गदर्शन\n\n*आज मैं आपके स्वास्थ्य संबंधी किस प्रश्न में मदद करूँ?*",
    onlineStatus: 'ऑनलाइन • बहुभाषी एआई',
    typingText: 'हेल्थ शील्ड एआई सोच रहा है...',
    hospitalModalTitle: 'निकटतम अस्पताल एवं आपातकालीन सुविधाएं',
    hospitalModalSubtitle: 'आपके स्थान के आधार पर वास्तविक स्वास्थ्य केंद्रों की जानकारी',
    detectLocationBtn: 'मेरे वर्तमान स्थान का उपयोग करें',
    detectingLocation: 'जीपीएस स्थान प्राप्त किया जा रहा है...',
    locationPermissionDenied: 'स्थान अनुमति अस्वीकृत हुई। आप नीचे अपने शहर का नाम लिखकर खोज सकते हैं।',
    searchCityPlaceholder: 'क्षेत्र, शहर या पिनकोड दर्ज करें (उदा. 110029, अंधेरी पश्चिम, दिल्ली)...',
    searchBtn: 'खोजें',
    filterAll: 'सभी केंद्र',
    filterEmergency: '24/7 आपातकाल',
    filterGovernment: 'सरकारी अस्पताल',
    filterPrivate: 'निजी अस्पताल',
    getDirections: 'रास्ता देखें (Maps)',
    callHospital: 'कॉल करें',
    openGoogleMaps: 'Google Maps पर देखें',
    emergencyHelplines: 'राष्ट्रीय आपातकालीन नंबर (भारत)',
    nationalEmergency: 'राष्ट्रीय आपातकाल: 112',
    ambulance: 'एम्बुलेंस: 108',
    teleManas: 'टेली-मानस (मानसिक स्वास्थ्य): 14416',
    distanceAway: 'दूरी पर',
    open24x7Badge: '24/7 आपातकालीन सेवा',
    noHospitalsFound: 'इस क्षेत्र के लिए कोई अस्पताल नहीं मिला। कृपया नजदीकी प्रमुख शहर खोजें।',
    askingAIAboutHospital: 'के बारे में चिकित्सा सेवाओं की जानकारी दें',
    topics: [
      { id: 'flu', title: 'फ्लू और इन्फ्लूएंजा', icon: 'Thermometer', description: 'लक्षण, बचाव और घरेलू उपाय', prompt: 'फ्लू (इन्फ्लूएंजा) के लक्षण, रोकथाम और उपचार के बारे में हिन्दी में विस्तार से बताएं।' },
      { id: 'diabetes', title: 'मधुमेह (डायबिटीज)', icon: 'Droplets', description: 'शुगर नियंत्रण और खानपान', prompt: 'डायबिटीज (मधुमेह) के लक्षण, प्रकार और शुगर नियंत्रण के उपाय हिन्दी में बताएं।' },
      { id: 'mental-health', title: 'मानसिक स्वास्थ्य', icon: 'Brain', description: 'तनाव, चिंता और अवसाद', prompt: 'तनाव, चिंता और मानसिक शांति के लिए स्वास्थ्य सुझाव हिन्दी में दें।' },
      { id: 'heart', title: 'हृदय रोग और रक्तचाप', icon: 'Heart', description: 'दिल की सेहत और बीपी नियंत्रण', prompt: 'हृदय रोग के शुरुआती लक्षण, जोखिम कारक और बचाव के तरीके हिन्दी में बताएं।' },
      { id: 'covid', title: 'कोविड-19 जागरूकता', icon: 'Activity', description: 'नए लक्षण और सावधानियां', prompt: 'कोविड-19 के लक्षण, बचाव और सुरक्षा उपायों की ताजा जानकारी दें।' },
      { id: 'nutrition', title: 'पौष्टिक आहार और पोषण', icon: 'Leaf', description: 'संतुलित भोजन के नियम', prompt: 'स्वस्थ और संतुलित दैनिक भोजन के व्यावहारिक सुझाव हिन्दी में दें।' },
      { id: 'allergies', title: 'एलर्जी और दमा', icon: 'Wind', description: 'धूल, पराग और सांस की तकलीफ', prompt: 'एलर्जी और दमा के लक्षण, कारण और राहत के उपाय बताएं।' },
      { id: 'sleep', title: 'नींद और विश्राम', icon: 'Moon', description: 'अनिद्रा से छुटकारा', prompt: 'अच्छी और गहरी नींद के लिए स्वास्थ्य सुझाव और अनिद्रा से बचाव के तरीके बताएं।' },
    ],
    quickSymptoms: [
      { label: 'बुखार और ठंड लगना', prompt: 'मुझे बुखार और ठंड लग रही है। इसके क्या कारण हो सकते हैं और मुझे क्या करना चाहिए?' },
      { label: 'छाती में दर्द या भारीपन', prompt: 'छाती में दर्द कब एक गंभीर आपात स्थिति का संकेत होता है?' },
      { label: 'सांस लेने में तकलीफ', prompt: 'सांस फूलने या सांस लेने में परेशानी के क्या मुख्य कारण हो सकते हैं?' },
      { label: 'तेज सिरदर्द', prompt: 'अचानक तेज सिरदर्द होने पर क्या सावधानियां बरतनी चाहिए?' },
      { label: 'हाई ब्लड शुगर के लक्षण', prompt: 'उच्च रक्त शर्करा (हाई ब्लड शुगर) के मुख्य शुरुआती लक्षण क्या हैं?' },
      { label: 'लगातार खांसी', prompt: 'दो सप्ताह से अधिक समय से लगातार खांसी आ रही है, क्या करना चाहिए?' },
    ],
    authSignInTitle: 'हेल्थ शील्ड में आपका स्वागत है',
    authSignUpTitle: 'अपना खाता बनाएं',
    authSubtitle: 'AI रोग जागरूकता, लक्षण मार्गदर्शन और निकटतम आपातकालीन देखभाल के लिए आपका स्वास्थ्य साथी',
    authSignInTab: 'साइन इन',
    authSignUpTab: 'नया खाता',
    authNameLabel: 'पूरा नाम',
    authNamePlaceholder: 'अपना पूरा नाम दर्ज करें',
    authEmailLabel: 'ईमेल पता',
    authEmailPlaceholder: 'you@example.com',
    authPasswordLabel: 'पासवर्ड',
    authPasswordPlaceholder: 'कम से कम 6 अक्षर',
    authSignInBtn: 'साइन इन करें',
    authSignUpBtn: 'खाता बनाएं',
    authSigningIn: 'साइन इन हो रहा है...',
    authCreatingAccount: 'खाता बनाया जा रहा है...',
    authSignOut: 'साइन आउट',
    authSecurityBadge: 'निजी और एन्क्रिप्टेड स्वास्थ्य पहुंच',
  },

  ta: {
    appTitle: 'பொது சுகாதார கவசம்',
    appSubtitle: 'AI அடிப்படையிலான சுகாதார தகவல் உதவியாளர்',
    aiActive: 'Gemini AI செயலில் உள்ளது',
    offlineMode: 'ஆஃப்லைன் அறிவு தளம்',
    nearbyHospitals: 'அருகிலுள்ள மருத்துவமனைகள்',
    findHospitalsBtn: 'மருத்துவமனைகள்',
    symptomChecker: 'அறிகுறி சரிபார்ப்பு',
    newChat: 'புதிய உரையாடல்',
    commonTopics: 'பொதுவான சுகாதார தலைப்புகள்',
    clickTopicHint: 'உரையாடலைத் தொடங்க ஒரு தலைப்பைக் கிளிக் செய்யவும்',
    emergencyTitle: 'அவசரநிலையா?',
    emergencyDesc: 'மருத்துவ அவசரநிலைக்கு உடனடியாக 112 அல்லது 108 ஐ அழைக்கவும்.',
    crisisLifeline: 'மனநல உதவி எண்: 14416 (Tele-MANAS)',
    medicalDisclaimerTitle: 'மருத்துவ மறுப்பு:',
    medicalDisclaimerText: 'ஹெல்த் ஷீல்ட் AI கல்வி நோக்கங்களுக்காக பொது சுகாதார தகவல்களை மட்டுமே வழங்குகிறது. இது தகுதியான மருத்துவ ஆலோசனை அல்லது சிகிச்சைக்கு மாற்றாகாது. அவசரநிலைகளில் 112 அல்லது 108 ஐ தொடர்பு கொள்ளவும்.',
    chatPlaceholder: 'அறிகுறிகள், நோய்கள், மருந்துகள் அல்லது மருத்துவமனைகள் பற்றி கேளுங்கள்...',
    inputHelpText: 'அனுப்ப Enter அழுத்தவும் • புதிய வரிக்கு Shift+Enter அழுத்தவும்',
    symptomGuideTitle: 'அறிகுறி சரிபார்ப்பு வழிகாட்டி',
    symptomGuideSubtitle: 'ஒரு அறிகுறியைத் தேர்ந்தெடுக்கவும் அல்லது உங்கள் கேள்வியைத் தட்டச்சு செய்யவும்',
    symptomGuideDismiss: 'மூடு',
    symptomGuideFooter: 'இது பொதுவான வழிகாட்டுதலுக்கு மட்டுமே. துல்லியமான நோயறிதலுக்கு மருத்துவரை அணுகவும்.',
    welcomeGreeting: "வணக்கம்! நான் **ஹெல்த் ஷீல்ட் AI**, உங்கள் பன்மொழி சுகாதார தகவல் உதவியாளர்.\n\nநான் உங்களுக்கு உதவ முடியும்:\n- பொதுவான நோய்கள் மற்றும் அறிகுறிகள் (காய்ச்சல், சர்க்கரை நோய், இதய நலம்)\n- நோய் தடுப்பு மற்றும் ஆரோக்கியமான வாழ்க்கை முறை\n- அருகிலுள்ள மருத்துவமனைகள் மற்றும் அவசர சிகிச்சை மையங்களை கண்டறிதல்\n- அவசர மருத்துவ உதவி எப்போது தேவைப்படும் என்ற வழிகாட்டுதல்\n\n*இன்று உங்கள் உடல்நலம் குறித்து என்ன தெரிந்து கொள்ள விரும்புகிறீர்கள்?*",
    onlineStatus: 'ஆன்லைன் • தமிழ் AI',
    typingText: 'ஹெல்த் ஷீல்ட் AI யோசிக்கிறது...',
    hospitalModalTitle: 'அருகிலுள்ள மருத்துவமனைகள் மற்றும் அவசர சிகிச்சை',
    hospitalModalSubtitle: 'உங்கள் தற்போதைய இருப்பிடத்தை அடிப்படையாகக் கொண்ட மருத்துவ மையங்கள்',
    detectLocationBtn: 'என் தற்போதைய இருப்பிடத்தைப் பயன்படுத்து',
    detectingLocation: 'இருப்பிடம் கண்டறியப்படுகிறது...',
    locationPermissionDenied: 'இருப்பிட அனுமதி மறுக்கப்பட்டது. உங்கள் நகரத்தின் பெயரை கீழே உள்ளிட்டு தேடலாம்.',
    searchCityPlaceholder: 'பகுதி, நகரம் அல்லது பின்கோடை உள்ளிடவும் (எ.கா. 600006, அண்ணா நகர், சென்னை)...',
    searchBtn: 'தேடு',
    filterAll: 'அனைத்து மையங்கள்',
    filterEmergency: '24/7 அவசர சிகிச்சை',
    filterGovernment: 'அரசு மருத்துவமனை',
    filterPrivate: 'தனியார் மருத்துவமனை',
    getDirections: 'வழித்தடம் (Maps)',
    callHospital: 'அழைக்கவும்',
    openGoogleMaps: 'Google Maps இல் திறக்க',
    emergencyHelplines: 'அவசர உதவி எண்கள் (இந்தியா)',
    nationalEmergency: 'தேசிய அவசர உதவி: 112',
    ambulance: 'ஆம்புலன்ஸ்: 108',
    teleManas: 'Tele-MANAS (மனநலம்): 14416',
    distanceAway: 'தொலைவில்',
    open24x7Badge: '24/7 அவசர சிகிச்சை',
    noHospitalsFound: 'இந்த பகுதியில் மருத்துவமனைகள் கிடைக்கவில்லை. அருகிலுள்ள முக்கிய நகரத்தை தேடவும்.',
    askingAIAboutHospital: 'பற்றிய மருத்துவ சேவைகளை விவரிக்கவும்:',
    topics: [
      { id: 'flu', title: 'காய்ச்சல் & சளி (Flu)', icon: 'Thermometer', description: 'அறிகுறிகள் மற்றும் சிகிச்சை', prompt: 'காய்ச்சல் (இன்ஃப்ளூயன்ஸா) அறிகுறிகள், தடுப்பு மற்றும் வீட்டு பராமரிப்பு பற்றி தமிழில் விளக்குங்கள்.' },
      { id: 'diabetes', title: 'சர்க்கரை நோய் (நீரிழிவு)', icon: 'Droplets', description: 'இரத்த சர்க்கரை கட்டுப்பாடு', prompt: 'சர்க்கரை நோயின் வகைகள், அறிகுறிகள் மற்றும் உணவு முறைகள் பற்றி தமிழில் கூறவும்.' },
      { id: 'mental-health', title: 'மனநலம் & நல்வாழ்வு', icon: 'Brain', description: 'மன அழுத்தம் மற்றும் அமைதி', prompt: 'மன அழுத்தம், பதட்டம் குறைப்பதற்கான ஆலோசனைகளை தமிழில் வழங்கவும்.' },
      { id: 'heart', title: 'இதய ஆரோக்கியம்', icon: 'Heart', description: 'இரத்த அழுத்தம் மற்றும் தடுப்பு', prompt: 'இதய நோய்களின் ஆரம்ப அறிகுறிகள் மற்றும் பாதுகாக்கும் முறைகள் பற்றி தமிழில் விளக்குங்கள்.' },
      { id: 'covid', title: 'கோவிட்-19 விழிப்புணர்வு', icon: 'Activity', description: 'பாதுகாப்பு வழிகாட்டுதல்கள்', prompt: 'கோவிட்-19 அறிகுறிகள் மற்றும் தற்போதைய தடுப்பு நடவடிக்கைகள் பற்றி கூறவும்.' },
      { id: 'nutrition', title: 'ஆரோக்கிய உணவு & சத்துக்கள்', icon: 'Leaf', description: 'சீரான உணவு வழிகாட்டி', prompt: 'தினசரி ஆரோக்கியமான சீரான உணவு முறை பற்றி தமிழில் ஆலோசனை வழங்கவும்.' },
      { id: 'allergies', title: 'ஒவ்வாமை & ஆஸ்துமா', icon: 'Wind', description: 'சுவாசப் பிரச்சனை தீர்வுகள்', prompt: 'ஒவ்வாமை (Allergy) மற்றும் ஆஸ்துமாவுக்கான அறிகுறிகள் மற்றும் தீர்வுகள் பற்றி விளக்குங்கள்.' },
      { id: 'sleep', title: 'ஆரோக்கியமான தூக்கம்', icon: 'Moon', description: 'தூக்கமின்மை தீர்வுகள்', prompt: 'நல்ல ஆழ்ந்த தூக்கத்தைப் பெறுவதற்கான மருத்துவ குறிப்புகளை தமிழில் தெரிவிக்கவும்.' },
    ],
    quickSymptoms: [
      { label: 'காய்ச்சல் மற்றும் குளிர் நடுக்கம்', prompt: 'எனக்கு காய்ச்சலும் குளிர் நடுக்கமும் உள்ளது. இதற்கு என்ன காரணம், என்ன செய்ய வேண்டும்?' },
      { label: 'நெஞ்சு வலி அல்லது அழுத்தம்', prompt: 'நெஞ்சு வலி எப்போது உடனடி அவசர சிகிச்சைக்குரியது?' },
      { label: 'சுவாசிப்பதில் சிரமம்', prompt: 'சுவாசிப்பதில் சிரமம் அல்லது மூச்சுத்திணறல் ஏற்பட காரணங்கள் என்ன?' },
      { label: 'கடுமையான தலைவலி', prompt: 'திடீரென ஏற்படும் கடுமையான தலைவலிக்கு என்ன செய்ய வேண்டும்?' },
      { label: 'உயர் இரத்த சர்க்கரை அறிகுறிகள்', prompt: 'சர்க்கரை அளவு அதிகமாக இருப்பதற்கான முக்கிய அறிகுறிகள் யாவை?' },
      { label: 'தொடர் இருமல்', prompt: 'இரண்டு வாரங்களுக்கு மேலாக தொடர் இருமல் இருந்தால் என்ன செய்ய வேண்டும்?' },
    ],
    authSignInTitle: 'மீண்டும் வருக',
    authSignUpTitle: 'புதிய கணக்கை உருவாக்கவும்',
    authSubtitle: 'AI நோய் விழிப்புணர்வு, அறிகுறி வழிகாட்டுதல் மற்றும் அவசர மருத்துவ சேவைக்கான உங்கள் துணை',
    authSignInTab: 'உள்நுழைக',
    authSignUpTab: 'கணக்கு உருவாக்கு',
    authNameLabel: 'முழு பெயர்',
    authNamePlaceholder: 'உங்கள் முழு பெயரை உள்ளிடவும்',
    authEmailLabel: 'மின்னஞ்சல் முகவரி',
    authEmailPlaceholder: 'you@example.com',
    authPasswordLabel: 'கடவுச்சொல்',
    authPasswordPlaceholder: 'குறைந்தது 6 எழுத்துகள்',
    authSignInBtn: 'உள்நுழைக',
    authSignUpBtn: 'கணக்கு உருவாக்கு',
    authSigningIn: 'உள்நுழைகிறது...',
    authCreatingAccount: 'கணக்கு உருவாக்கப்படுகிறது...',
    authSignOut: 'வெளியேறு',
    authSecurityBadge: 'தனிப்பட்ட மற்றும் பாதுகாப்பான அணுகல்',
  },

  te: {
    appTitle: 'పబ్లిక్ హెల్త్ షీల్డ్',
    appSubtitle: 'AI ఆధారిత ప్రజారోగ్య సమాచార సహాయకుడు',
    aiActive: 'Gemini AI యాక్టివ్',
    offlineMode: 'ఆఫ్‌లైన్ విజ్ఞాన నిధి',
    nearbyHospitals: 'సమీప ఆసుపత్రులు',
    findHospitalsBtn: 'ఆసుపత్రులు',
    symptomChecker: 'లక్షణాల తనిఖీ',
    newChat: 'కొత్త సంభాషణ',
    commonTopics: 'సాధారణ ఆరోగ్య అంశాలు',
    clickTopicHint: 'సంభాషణను ప్రారంభించడానికి ఒక అంశాన్ని ఎంచుకోండి',
    emergencyTitle: 'అత్యవసరమా?',
    emergencyDesc: 'వైద్య అత్యవసర పరిస్థితుల్లో వెంటనే 112 లేదా 108 కు కాల్ చేయండి.',
    crisisLifeline: 'మానసిక ఆరోగ్య హెల్ప్‌లైన్: 14416 (Tele-MANAS)',
    medicalDisclaimerTitle: 'వైద్య నిరాకరణ:',
    medicalDisclaimerText: 'హెల్త్ షీల్డ్ AI సాధారణ ఆరోగ్య విద్య మరియు అవగాహన కొరకు మాత్రమే. ఇది వృత్తిపరమైన వైద్య సలహా, నిర్ధారణ లేదా చికిత్సకు ప్రత్యామ్నాయం కాదు. అత్యవసర పరిస్థితుల్లో 112 లేదా 108 కి సంప్రదించండి.',
    chatPlaceholder: 'లక్షణాలు, వ్యాధులు, మందులు లేదా సమీప ఆసుపత్రుల గురించి అడగండి...',
    inputHelpText: 'పంపడానికి Enter నొక్కండి • కొత్త లైన్ కోసం Shift+Enter నొక్కండి',
    symptomGuideTitle: 'లక్షణాల తనిఖీ గైడ్',
    symptomGuideSubtitle: 'క్రింది లక్షణాన్ని ఎంచుకోండి లేదా మీ ప్రశ్నను టైప్ చేయండి',
    symptomGuideDismiss: 'మూసివేయి',
    symptomGuideFooter: 'ఇది ప్రాథమిక సమాచారం కోసం మాత్రమే. సరైన నిర్ధారణ కోసం వైద్యుడిని సంప్రదించండి.',
    welcomeGreeting: "నమస్కారం! నేను **హెల్త్ షీల్డ్ AI**, మీ బహుభాషా ఆరోగ్య సమాచార సహాయకుడిని.\n\nనేను మీకు సహాయపడగలను:\n- వ్యాధులు మరియు లక్షణాల సమాచారం (ఫ్లూ, మధుమేహం, గుండె ఆరోగ్యం)\n- నివారణ పద్ధతులు మరియు ఆరోగ్యకరమైన జీవనశైలి\n- సమీపంలోని ఆసుపత్రులు మరియు అత్యవసర చికిత్స కేంద్రాలను కనుగొనడం\n- అత్యవసర వైద్య సహాయం ఎప్పుడు అవసరమో తెలియజేయడం\n\n*ఈ రోజు మీ ఆరోగ్యానికి సంబంధించి నేను ఏ విధంగా సహాయపడగలను?*",
    onlineStatus: 'ఆన్‌లైన్ • తెలుగు AI',
    typingText: 'హెల్త్ షీల్డ్ AI సమాధానాన్ని సిద్ధం చేస్తోంది...',
    hospitalModalTitle: 'సమీప ఆసుపత్రులు & అత్యవసర కేంద్రాలు',
    hospitalModalSubtitle: 'మీ ప్రస్తుత ప్రదేశం ఆధారంగా రియల్-టైమ్ ఆరోగ్య కేంద్రాల వివరాలు',
    detectLocationBtn: 'నా ప్రస్తుత లొకేషన్‌ను ఉపయోగించండి',
    detectingLocation: 'లొకేషన్ శోధిస్తోంది...',
    locationPermissionDenied: 'లొకేషన్ యాక్సెస్ నిరాకరించబడింది. క్రింద మీ నగర పేరు నమోదు చేసి శోధించవచ్చు.',
    searchCityPlaceholder: 'ప్రాంతం, నగరం లేదా పిన్‌కోడ్ నమోదు చేయండి (ఉదా. 500082, మాదాపూర్, హైదరాబాద్)...',
    searchBtn: 'వెతకండి',
    filterAll: 'అన్ని కేంద్రాలు',
    filterEmergency: '24/7 అత్యవసర సేవలు',
    filterGovernment: 'ప్రభుత్వ ఆసుపత్రి',
    filterPrivate: 'ప్రైవేట్ ఆసుపత్రి',
    getDirections: 'దారి చూపించు (Maps)',
    callHospital: 'కాల్ చేయండి',
    openGoogleMaps: 'Google Maps లో తెరవండి',
    emergencyHelplines: 'జాతీయ అత్యవసర నంబర్లు (భారతదేశం)',
    nationalEmergency: 'జాతీయ అత్యవసరం: 112',
    ambulance: 'అంబులెన్స్: 108',
    teleManas: 'టెలి-మానస్ (మానసిక ఆరోగ్యం): 14416',
    distanceAway: 'దూరంలో',
    open24x7Badge: '24/7 ఎమర్జెన్సీ',
    noHospitalsFound: 'ఈ ప్రాంతంలో ఆసుపత్రులు కనుగొనబడలేదు. సమీప ప్రధాన నగరాన్ని శోధించండి.',
    askingAIAboutHospital: 'గురించి వైద్య సేవల వివరాలను తెలపండి:',
    topics: [
      { id: 'flu', title: 'ఫ్లూ & జలుబు (Flu)', icon: 'Thermometer', description: 'లక్షణాలు మరియు చికిత్స', prompt: 'ఫ్లూ (ఇన్‌ఫ్లుయెంజా) లక్షణాలు, నివారణ మరియు సంరక్షణ గురించి తెలుగులో వివరించండి.' },
      { id: 'diabetes', title: 'మధుమేహం (షుగర్ వ్యాధి)', icon: 'Droplets', description: 'రక్తంలో చక్కెర నియంత్రణ', prompt: 'మధుమేహం రకాలు, లక్షణాలు మరియు నియంత్రణ మార్గాల గురించి తెలుగులో చెప్పండి.' },
      { id: 'mental-health', title: 'మానసిక ఆరోగ్యం', icon: 'Brain', description: 'ఒత్తిడి, ఆందోళన నివారణ', prompt: 'ఒత్తిడి మరియు మానసిక ఆందోళనను అధిగమించడానికి ఆరోగ్యకరమైన సూచనలు ఇవ్వండి.' },
      { id: 'heart', title: 'గుండె ఆరోగ్యం', icon: 'Heart', description: 'రక్తపోటు మరియు గుండె రక్షణ', prompt: 'గుండె జబ్బుల ప్రాథమిక లక్షణాలు మరియు నివారణ మార్గాల గురించి తెలుగులో వివరించండి.' },
      { id: 'covid', title: 'కోవిడ్-19 అవగాహన', icon: 'Activity', description: 'తాజా లక్షణాలు & జాగ్రత్తలు', prompt: 'కోవిడ్-19 ప్రస్తుత లక్షణాలు మరియు రక్షణ చర్యల గురించి తెలియజేయండి.' },
      { id: 'nutrition', title: 'పౌష్టికాహారం & డైట్', icon: 'Leaf', description: 'సమతుల్య ఆహార నియమాలు', prompt: 'ఆరోగ్యకరమైన మరియు సమతుల్య ఆహారం గురించి ఆచరణాత్మక చిట్కాలు ఇవ్వండి.' },
      { id: 'allergies', title: 'అలెర్జీ & ఆస్తమా', icon: 'Wind', description: 'శ్వాసకోశ సమస్యల నివారణ', prompt: 'సాధారణ అలెర్జీలు మరియు ఆస్తమా లక్షణాలు, కారణాలు మరియు ఉపశమనాల గురించి చెప్పండి.' },
      { id: 'sleep', title: 'మంచి నిద్ర & విశ్రాంతి', icon: 'Moon', description: 'నిద్రలేమి నివారణ చిట్కాలు', prompt: 'ప్రశాంతమైన మరియు మంచి నిద్ర కోసం ఉపయోగపడే ఆరోగ్య చిట్కాలు తెలుగులో తెలపండి.' },
    ],
    quickSymptoms: [
      { label: 'జ్వరం & వణుకు', prompt: 'నాకు జ్వరం మరియు చలిగా ఉంది. దీనికి కారణాలు ఏమిటి మరియు నేను ఏమి చేయాలి?' },
      { label: 'ఛాతీ నొప్పి లేదా బిగుతు', prompt: 'ఛాతీ నొప్పి ఎప్పుడు అత్యవసర చికిత్సకు సంకేతం?' },
      { label: 'శ్వాస తీసుకోవడంలో ఇబ్బంది', prompt: 'ఆయాసం లేదా శ్వాస ఆడకపోవడానికి సాధారణ కారణాలు ఏమిటి?' },
      { label: 'తీవ్రమైన తలనొప్పి', prompt: 'తీవ్రమైన తలనొప్పి అకస్మాత్తుగా వచ్చినప్పుడు ఎలాంటి జాగ్రత్తలు తీసుకోవాలి?' },
      { label: 'హై బ్లడ్ షుగర్ లక్షణాలు', prompt: 'రక్తంలో చక్కెర స్థాయి పెరిగినప్పుడు కనిపించే ముఖ్యమైన లక్షణాలు ఏమిటి?' },
      { label: 'నిరంతర దగ్గు', prompt: 'రెండు వారాలకు పైగా దగ్గు తగ్గకపోతే ఏమి చేయాలి?' },
    ],
    authSignInTitle: 'తిరిగి స్వాగతం',
    authSignUpTitle: 'మీ ఖాతాను సృష్టించండి',
    authSubtitle: 'AI వ్యాధి అవగాహన, లక్షణాల మార్గదర్శకం మరియు సమీప అత్యవసర సేవలకు మీ ఆరోగ్య సహాయకుడు',
    authSignInTab: 'సైన్ ఇన్',
    authSignUpTab: 'ఖాతా సృష్టించు',
    authNameLabel: 'పూర్తి పేరు',
    authNamePlaceholder: 'మీ పూర్తి పేరు నమోదు చేయండి',
    authEmailLabel: 'ఇమెయిల్ చిరునామా',
    authEmailPlaceholder: 'you@example.com',
    authPasswordLabel: 'పాస్‌వర్డ్',
    authPasswordPlaceholder: 'కనీసం 6 అక్షరాలు',
    authSignInBtn: 'సైన్ ఇన్',
    authSignUpBtn: 'ఖాతా సృష్టించు',
    authSigningIn: 'సైన్ ఇన్ అవుతోంది...',
    authCreatingAccount: 'ఖాతా సృష్టించబడుతోంది...',
    authSignOut: 'సైన్ అవుట్',
    authSecurityBadge: 'ప్రైవేట్ & సురక్షిత ఆరోగ్య యాక్సెస్',
  },
};
