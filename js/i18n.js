(function (global) {
  const KS = (global.KalaSetu = global.KalaSetu || {});
  const CACHE_KEY = 'kalasetu_i18n_cache_v2';

  KS.LANGUAGES = [
    // National
    { code: 'en', speechCode: 'en-IN', name: 'English', native: 'English', group: 'National / Global', rtl: false },
    { code: 'hi', speechCode: 'hi-IN', name: 'Hindi', native: 'हिन्दी', group: 'National', rtl: false },
    // Regional (India)
    { code: 'te', speechCode: 'te-IN', name: 'Telugu', native: 'తెలుగు', group: 'Regional (India)', rtl: false },
    { code: 'ta', speechCode: 'ta-IN', name: 'Tamil', native: 'தமிழ்', group: 'Regional (India)', rtl: false },
    { code: 'bn', speechCode: 'bn-IN', name: 'Bengali', native: 'বাংলা', group: 'Regional (India)', rtl: false },
    { code: 'mr', speechCode: 'mr-IN', name: 'Marathi', native: 'मराठी', group: 'Regional (India)', rtl: false },
    { code: 'gu', speechCode: 'gu-IN', name: 'Gujarati', native: 'ગુજરાતી', group: 'Regional (India)', rtl: false },
    { code: 'kn', speechCode: 'kn-IN', name: 'Kannada', native: 'ಕನ್ನಡ', group: 'Regional (India)', rtl: false },
    { code: 'ml', speechCode: 'ml-IN', name: 'Malayalam', native: 'മലയാളം', group: 'Regional (India)', rtl: false },
    { code: 'pa', speechCode: 'pa-IN', name: 'Punjabi', native: 'ਪੰਜਾਬੀ', group: 'Regional (India)', rtl: false },
    { code: 'or', speechCode: 'or-IN', name: 'Odia', native: 'ଓଡ଼ିଆ', group: 'Regional (India)', rtl: false },
    { code: 'ur', speechCode: 'ur-PK', name: 'Urdu', native: 'اردو', group: 'Regional (India)', rtl: true },
    // International
    { code: 'es', speechCode: 'es-ES', name: 'Spanish', native: 'Español', group: 'International', rtl: false },
    { code: 'fr', speechCode: 'fr-FR', name: 'French', native: 'Français', group: 'International', rtl: false },
    { code: 'de', speechCode: 'de-DE', name: 'German', native: 'Deutsch', group: 'International', rtl: false },
    { code: 'ar', speechCode: 'ar-SA', name: 'Arabic', native: 'العربية', group: 'International', rtl: true },
    { code: 'ja', speechCode: 'ja-JP', name: 'Japanese', native: '日本語', group: 'International', rtl: false },
    { code: 'zh', speechCode: 'zh-CN', name: 'Chinese', native: '中文', group: 'International', rtl: false }
  ];

  // Built-in core phrase translations so UI switches instantaneously even offline
  const PHRASES = {
    'KALASETU GATEKEEPER': {
      hi: 'कलासेतु गेटकीपर', te: 'కళాసేతు గేట్‌కీపర్', ta: 'கலாசேது கேட்கீப்பர்', bn: 'কলাসেতু গেটকিপার',
      mr: 'कलासेतू गेटकीपर', gu: 'કલાસેતુ ગેટકીપર', kn: 'ಕಲಾಸೇತು ಗೇಟ್‌ಕೀಪರ್', ml: 'കലാസേതു ഗേറ്റ്കീപ്പർ',
      pa: 'ਕਲਾਸੇਤੂ ਗੇਟਕੀਪਰ', or: 'କଳାସେତୁ ଗେଟକିପର', ur: 'کلاسیتو گیٹ کیپر',
      es: 'GUARDIÁN KALASETU', fr: 'PORTAIL KALASETU', de: 'KALASETU ZUGANGSPORTAL', ar: 'بوابة كالاسيتو', ja: 'カらせトゥ・ゲートキーパー', zh: 'KalaSetu 门户验证'
    },
    'SIGN IN': {
      hi: 'साइन इन', te: 'సైన్ ఇన్', ta: 'உள்நுழைக', bn: 'সাইন ইন', mr: 'साइन इन', gu: 'સાઇન ઇન',
      kn: 'ಸೈನ್ ಇನ್', ml: 'സൈൻ ഇൻ', pa: 'ਸਾਈਨ ਇਨ', or: 'ସାଇନ୍ ଇନ୍', ur: 'سائن ان',
      es: 'INICIAR SESIÓN', fr: 'CONNEXION', de: 'ANMELDEN', ar: 'تسجيل الدخول', ja: 'サインイン', zh: '登录'
    },
    'CREATE ACCOUNT': {
      hi: 'खाता बनाएं', te: 'ఖాతా సృష్టించండి', ta: 'கணக்கை உருவாக்கவும்', bn: 'অ্যাকাউন্ট তৈরি করুন', mr: 'खाते तयार करा', gu: 'ખાતું બનાવો',
      kn: 'ಖಾತೆ ತೆರೆಯಿರಿ', ml: 'അക്കൗണ്ട് സൃഷ്ടിക്കുക', pa: 'ਖਾਤਾ ਬਣਾਓ', or: 'ଆକାଉଣ୍ଟ ତିଆରି କରନ୍ତୁ', ur: 'اکاؤنٹ بنائیں',
      es: 'CREAR CUENTA', fr: 'CRÉER UN COMPTE', de: 'KONTO ERSTELLEN', ar: 'إنشاء حساب', ja: 'アカウント作成', zh: '创建账户'
    },
    'SELECT YOUR ACTIVE GUILD ROLE': {
      hi: 'अपनी सक्रिय गिल्ड भूमिका चुनें', te: 'మీ యాక్టివ్ గిల్డ్ పాత్రను ఎంచుకోండి', ta: 'உங்கள் கில்ட் பங்கைத் தேர்ந்தெடுக்கவும்', bn: 'আপনার সক্রিয় গিল্ড ভূমিকা নির্বাচন করুন',
      mr: 'तुमची सक्रिय गिल्ड भूमिका निवडा', gu: 'તમારી સક્રિય ગિલ્ડ ભૂમिका પસંદ કરો', kn: 'ನಿಮ್ಮ ಸಕ್ರಿಯ ಗಿಲ್ಡ್ ಪಾತ್ರವನ್ನು ಆಯ್ಕೆಮಾಡಿ', ml: 'നിങ്ങളുടെ സജീവ ഗിൽഡ് റോൾ തിരഞ്ഞെടുക്കുക',
      pa: 'ਆਪਣੀ ਸਰਗਰਮ ਗਿਲਡ ਭੂਮਿਕਾ ਚੁਣੋ', or: 'ଆପଣଙ୍କ ସକ୍ରିୟ ଗିଲ୍ଡ ଭୂମିକା ବାଛନ୍ତୁ', ur: 'اپنا فعال گلڈ کردار منتخب کریں',
      es: 'SELECCIONE SU ROL DE GREMIO', fr: 'CHOISISSEZ VOTRE RÔLE', de: 'GILDE-ROLLE AUSWÄHLEN', ar: 'اختر دورك النشط', ja: 'ギルドの役割を選択', zh: '选择您的行会角色'
    },
    'EMAIL ADDRESS': {
      hi: 'ईमेल पता', te: 'ఇమెయిల్ చిరునామా', ta: 'மின்னஞ்சல் முகவரி', bn: 'ইমেল ঠিকানা', mr: 'ईमेल पत्ता', gu: 'ઇમેઇલ સરનામું',
      kn: 'ಇಮೇಲ್ ವಿಳಾಸ', ml: 'ഇമെയിൽ വിലാസം', pa: 'ਈਮੇਲ ਪਤਾ', or: 'ଇମେଲ୍ ଠିକଣା', ur: 'ای میل ایڈریس',
      es: 'CORREO ELECTRÓNICO', fr: 'ADRESSE E-MAIL', de: 'E-MAIL-ADRESSE', ar: 'البريد الإلكتروني', ja: 'メールアドレス', zh: '电子邮件地址'
    },
    'SECURITY PASSWORD': {
      hi: 'सुरक्षा पासवर्ड', te: 'భద్రతా పాస్‌వర్డ్', ta: 'பாதுகாப்பு கடவுச்சொல்', bn: 'নিরাপত্তা পাসওয়ার্ড', mr: 'सुरक्षा पासवर्ड', gu: 'સુરક્ષા પાસવર્ડ',
      kn: 'ಭದ್ರತಾ ಪಾಸ್‌ವರ್ಡ್', ml: 'സുരക്ഷാ പാസ്‌വേഡ്', pa: 'ਸੁਰੱਖਿਆ ਪਾਸਵਰਡ', or: 'ସୁରକ୍ଷା ପାସୱାର୍ଡ', ur: 'سیکیورٹی پاس ورڈ',
      es: 'CONTRASEÑA DE SEGURIDAD', fr: 'MOT DE PASSE', de: 'SICHERHEITSPASSWORT', ar: 'كلمة مرور الأمان', ja: 'セキュリティパスワード', zh: '安全密码'
    },
    'Keep me authenticated': {
      hi: 'मुझे प्रमाणित रखें', te: 'నన్ను ప్రమాణీకరించి ఉంచండి', ta: 'என்னை அங்கீகரித்த நிலையில் வைத்திருங்கள்', bn: 'আমাকে প্রমাণীকৃত রাখুন',
      mr: 'मला प्रमाणित ठेवा', gu: 'મને પ્રમાણિત રાખો', kn: 'ನನ್ನನ್ನು ದೃಢೀಕರಿಸಿದಂತೆ ಇರಿಸಿ', ml: 'എന്നെ പ്രമാണീകരിച്ച് നിലനിർത്തുക',
      pa: 'ਮੈਨੂੰ ਪ੍ਰਮਾਣਿਤ ਰੱਖੋ', or: 'ମୋତେ ପ୍ରମାଣିତ ରଖନ୍ତୁ', ur: 'مجھے تصدیق شدہ رکھیں',
      es: 'Mantener sesión iniciada', fr: 'Rester authentifié', de: 'Angemeldet bleiben', ar: 'أبقني مسجلاً', ja: '認証を維持する', zh: '保持登录状态'
    },
    '→ UNLOCK & ENTER KALASETU WEBSITE': {
      hi: '→ कलासेतु वेबसाइट अनलॉक करें और प्रवेश करें', te: '→ కళాసేతు వెబ్‌సైట్‌ను అన్‌లాక్ చేసి ప్రవేశించండి', ta: '→ கலாசேது இணையதளத்தைத் திறந்து நுழையவும்',
      bn: '→ কলাসেতু ওয়েবসাইট আনলক করুন ও প্রবেশ করুন', mr: '→ कलासेतू वेबसाइट अनलॉक करा आणि प्रवेश करा', gu: '→ કલાસેતુ વેબસાઇટ અનલૉક કરો અને પ્રવેશ કરો',
      kn: '→ ಕಲಾಸೇತು ವೆಬ್‌ಸೈಟ್ ಅನ್‌ಲಾಕ್ ಮಾಡಿ ಪ್ರವೇಶಿಸಿ', ml: '→ കലാസേതു വെബ്‌സൈറ്റ് അൺലോക്ക് ചെയ്ത് പ്രവേശിക്കുക', pa: '→ ਕਲਾਸੇਤੂ ਵੈੱਬਸਾਈਟ ਅਨਲੌਕ ਕਰੋ ਅਤੇ ਦਾਖਲ ਹੋਵੋ',
      or: '→ କଳାସେତୁ ୱେବସਾਈଟ୍ ଅନଲକ୍ କରି ପ୍ରବେଶ କରନ୍ତୁ', ur: '→ کلاسیتو ویب سائٹ ان لاک کریں اور داخل ہوں',
      es: '→ DESBLOQUEAR Y ENTRAR A KALASETU', fr: '→ DÉVERROUILLER ET ENTRER SUR KALASETU', de: '→ KALASETU FREISCHALTEN & BETRETEN',
      ar: '→ فتح والدخول إلى موقع كالاسيتو', ja: '→ ロック解除してウェブサイトへ入る', zh: '→ 解锁并进入 KalaSetu 网站'
    },
    'My Profile': {
      hi: 'मेरी प्रोफ़ाइल', te: 'నా ప్రొఫైల్', ta: 'என் சுயவிவரம்', bn: 'আমার প্রোফাইল', mr: 'माझी प्रोफाइल', gu: 'મારી પ્રોફાઇલ',
      kn: 'ನನ್ನ ಪ್ರೊಫೈಲ್', ml: 'എന്റെ പ്രൊഫൈൽ', pa: 'ਮੇਰੀ ਪ੍ਰੋਫਾਈਲ', or: 'ମୋର ପ୍ରୋଫାଇଲ୍', ur: 'میرا پروفائل',
      es: 'Mi Perfil', fr: 'Mon Profil', de: 'Mein Profil', ar: 'ملفي الشخصي', ja: 'マイプロフィール', zh: '我的个人资料'
    },
    'Edit Profile': {
      hi: 'प्रोफ़ाइल संपादित करें', te: 'ప్రొఫైల్ సవరించండి', ta: 'சுயவிவரத்தைத் திருத்து', bn: 'প্রোফাইল সম্পাদনা করুন', mr: 'प्रोफाइल संपादित करा', gu: 'પ્રોફાઇલ સંપાદિત કરો',
      kn: 'ಪ್ರೊಫೈಲ್ ಸಂಪಾದಿಸಿ', ml: 'പ്രൊഫൈൽ എഡിറ്റ് ചെയ്യുക', pa: 'ਪ੍ਰੋਫਾਈਲ ਸੋਧੋ', or: 'ପ୍ରୋଫାଇଲ୍ ସମ୍ପାଦନ କରନ୍ତୁ', ur: 'پروفائل میں ترمیم کریں',
      es: 'Editar Perfil', fr: 'Modifier le profil', de: 'Profil bearbeiten', ar: 'تعديل الملف الشخصي', ja: 'プロフィール編集', zh: '编辑资料'
    },
    'Save Profile Changes': {
      hi: 'प्रोफ़ाइल परिवर्तन सहेजें', te: 'ప్రొఫైల్ మార్పులను సేవ్ చేయండి', ta: 'மாற்றங்களைச் சேமி', bn: 'প্রোফাইল পরিবর্তন সংরক্ষণ করুন',
      mr: 'प्रोफाइल बदल जतन करा', gu: 'પ્રોફાઇલ ફેરફારો સાચવો', kn: 'ಪ್ರೊಫೈಲ್ ಬದಲಾವಣೆಗಳನ್ನು ಉಳಿಸಿ', ml: 'മാറ്റങ്ങൾ സംരക്ഷിക്കുക',
      pa: 'ਪ੍ਰੋਫਾਈਲ ਤਬਦੀਲੀਆਂ ਸੰਭਾਲੋ', or: 'ପ୍ରୋଫାଇଲ୍ ପରିବର୍ତ୍ତନ ସେଭ୍ କରନ୍ତୁ', ur: 'پروفائل کی تبدیلیاں محفوظ کریں',
      es: 'Guardar cambios', fr: 'Enregistrer le profil', de: 'Änderungen speichern', ar: 'حفظ التغييرات', ja: '変更を保存', zh: '保存更改'
    },
    'Voice Bridge': {
      hi: 'वॉयस ब्रिज', te: 'వాయిస్ బ్రిడ్జ్', ta: 'குரல் பாலம்', bn: 'ভয়েস ব্রিজ', mr: 'व्हॉइस ब्रिज', gu: 'વૉઇસ બ્રિજ',
      kn: 'ಧ್ವನಿ ಸೇತುವೆ', ml: 'വോയ്‌സ് ബ്രിഡ്ജ്', pa: 'ਵੌਇਸ ਬ੍ਰਿਜ', or: 'ଭଏସ୍ ବ୍ରିଜ୍', ur: 'وائس برج',
      es: 'Puente de Voz', fr: 'Pont Vocal', de: 'Sprachbrücke', ar: 'جسر الصوت', ja: '音声ブリッジ', zh: '语音翻译桥'
    },
    'Read Page Aloud': {
      hi: 'पेज जोर से पढ़ें', te: 'పేజీని బిగ్గరగా చదవండి', ta: 'பக்கத்தைச் சத்தமாகப் படி', bn: 'পৃষ্ঠা জোরে পড়ুন',
      mr: 'पृष्ठ मोठ्याने वाचा', gu: 'પૃષ્ઠ મોટેથી વાંચો', kn: 'ಪುಟವನ್ನು ಗಟ್ಟಿಯಾಗಿ ಓದಿ', ml: 'പേജ് ഉറക്കെ വായിക്കുക',
      pa: 'ਪੰਨਾ ਉੱਚੀ ਪੜ੍ਹੋ', or: 'ପୃଷ୍ଠା ଉଚ୍ଚ ସ୍ୱରରେ ପଢ଼ନ୍ତୁ', ur: 'صفحہ بلند آواز سے پڑھیں',
      es: 'Leer página en voz alta', fr: 'Lire la page à haute voix', de: 'Seite vorlesen', ar: 'اقرأ الصفحة بصوت عالٍ', ja: 'ページを読み上げる', zh: '朗读页面'
    },
    'Reset Demo': {
      hi: 'डेमो रीसेट करें', te: 'డెమో రీసెట్', ta: 'டெமோவை மீட்டமை', bn: 'ডেমো রিসেট', mr: 'डेमो रीसेट करा', gu: 'ડેમો રીસેટ કરો',
      kn: 'ಡೆಮೊ ಮರುಹೊಂದಿಸಿ', ml: 'ഡെമോ പുനഃസജ്ജമാക്കുക', pa: 'ਡੈਮੋ ਰੀਸੈਟ ਕਰੋ', or: 'ଡେମୋ ରିସେଟ୍', ur: 'ڈیمو ری سیٹ',
      es: 'Reiniciar Demo', fr: 'Réinitialiser', de: 'Demo zurücksetzen', ar: 'إعادة ضبط', ja: 'リセット', zh: '重置演示'
    },
    'Lock Gate': {
      hi: 'लॉक गेट / लॉगआउट', te: 'గేట్ లాక్ / లాగ్అవుట్', ta: 'பூட்டு / வெளியேறு', bn: 'গেট লক', mr: 'लॉक गेट', gu: 'લૉક ગੇટ',
      kn: 'ಗೇಟ್ ಲಾಕ್', ml: 'ഗേറ്റ് ലോക്ക്', pa: 'ਲੌਕ ਗੇਟ', or: 'ଲକ୍ ଗੇଟ୍', ur: 'گیٹ لاک',
      es: 'Cerrar Sesión', fr: 'Verrouiller', de: 'Abmelden', ar: 'تسجيل الخروج', ja: 'ログアウト', zh: '锁定退出'
    },
    'Back to Website': {
      hi: 'वेबसाइट पर वापस जाएं', te: 'వెబ్‌సైట్‌కు తిరిగి వెళ్ళండి', ta: 'இணையதளத்திற்குத் திரும்பு', bn: 'ওয়েবসাইটে ফিরে যান',
      mr: 'वेबसाइटवर परत जा', gu: 'વેબસાઇટ પર પાછા જાઓ', kn: 'ವೆಬ್‌ಸೈಟ್‌ಗೆ ಹಿಂತಿರುಗಿ', ml: 'വെബ്സൈറ്റിലേക്ക് മടങ്ങുക',
      pa: 'ਵੈੱਬਸਾਈਟ ਤੇ ਵਾਪਸ ਜਾਓ', or: 'ୱେବସਾਈଟକୁ ଫେରନ୍ତୁ', ur: 'ویب سائٹ پر واپس جائیں',
      es: 'Volver al Sitio', fr: 'Retour au site', de: 'Zurück zur Website', ar: 'العودة للموقع', ja: 'サイトへ戻る', zh: '返回网站'
    },
    'Explore Living History Archive ↓': {
      hi: 'जीवंत इतिहास संग्रह देखें ↓', te: 'జీవంత చరిత్ర ఆర్కైవ్ చూడండి ↓', ta: 'வாழும் வரலாற்று காப்பகத்தைக் காண்க ↓',
      bn: 'জীবন্ত ইতিহাস আর্কাইভ দেখুন ↓', mr: 'जिवंत इतिहास संग्रह पहा ↓', gu: 'જીવંત ઇતિહાસ આર્કાઇવ જુઓ ↓',
      kn: 'ಜೀವಂತ ಇತಿಹಾಸ ಸಂಗ್ರಹ ನೋಡಿ ↓', ml: 'ജീവിക്കുന്ന ചരിത്ര ശേഖരം കാണുക ↓', pa: 'ਜੀਵੰਤ ਇਤਿਹਾਸ ਪੁਰਾਲੇਖ ਵੇਖੋ ↓',
      or: 'ଜୀବନ୍ତ ଇତିହାସ ଅଭିଲେଖାଗାର ଦେଖନ୍ତୁ ↓', ur: 'زندہ تاریخ کا آرکائیو دیکھیں ↓',
      es: 'Explorar Archivo Histórico ↓', fr: 'Explorer les Archives Vivantes ↓', de: 'Lebendiges Archiv erkunden ↓',
      ar: 'استكشاف أرشيف التاريخ الحي ↓', ja: 'リビング・ヒストリー・アーカイブへ ↓', zh: '探索活态历史档案馆 ↓'
    },
    'Dive into Living History Archive ↓': {
      hi: 'जीवंत इतिहास संग्रह में प्रवेश करें ↓', te: 'జీవంత చరిత్ర ఆర్కైవ్‌లోకి వెళ్ళండి ↓', ta: 'வாழும் வரலாற்று காப்பகத்திற்குள் செல்லவும் ↓',
      bn: 'জীবন্ত ইতিহাস আর্কাইভে প্রবেশ করুন ↓', mr: 'जिवंत इतिहास संग्रहात प्रवेश करा ↓', gu: 'જીવંત ઇતિહાસ આર્કાઇવમાં પ્રવેશ કરો ↓',
      kn: 'ಜೀವಂತ ಇತಿಹಾಸ ಸಂಗ್ರಹಕ್ಕೆ ಪ್ರವೇಶಿಸಿ ↓', ml: 'ചരിത്ര ശേഖരത്തിലേക്ക് കടക്കുക ↓', pa: 'ਜੀਵੰਤ ਇਤਿਹਾਸ ਵਿੱਚ ਜਾਓ ↓',
      or: 'ଜୀବନ୍ତ ଇତିହାସକୁ ଯାଆନ୍ତୁ ↓', ur: 'زندہ تاریخ کے آرکائیو میں جائیں ↓',
      es: 'Sumergirse en el Archivo Histórico ↓', fr: 'Plonger dans les Archives Vivantes ↓', de: 'Ins Archiv eintauchen ↓',
      ar: 'الغوص في أرشيف التاريخ الحي ↓', ja: '歴史アーカイブへダイブ ↓', zh: '深入活态历史档案馆 ↓'
    },
    'Overview Metrics': {
      hi: 'अवलोकन मेट्रिक्स', te: 'అవలోకన గణాంకాలు', ta: 'மேலோட்ட அளவீடுகள்', bn: 'সংক্ষিপ্ত পরিসংখ্যান',
      es: 'Métricas Generales', fr: 'Aperçu des Métriques', de: 'Übersicht', ar: 'نظرة عامة', ja: '概要指標', zh: '概览指标'
    },
    'Browse Crafts Catalogs': {
      hi: 'शिल्प कैटलॉग देखें', te: 'హస్తకళల కేటలాగ్ చూడండి', ta: 'கைவினைப் பட்டியலைப் பார்', bn: 'শিল্প ক্যাটালগ দেখুন',
      es: 'Explorar Catálogo', fr: 'Parcourir le Catalogue', de: 'Katalog durchsuchen', ar: 'تصفح الكتالوج', ja: '工芸カタログを見る', zh: '浏览工艺品目录'
    },
    'My Craft Bag': {
      hi: 'मेरा शिल्प बैग', te: 'నా క్రాఫ్ట్ బ్యాగ్', ta: 'என் கைவினைப் பை', bn: 'আমার ক্রাফট ব্যাগ',
      es: 'Mi Bolsa', fr: 'Mon Panier', de: 'Mein Warenkorb', ar: 'حقيبتي', ja: 'クラフトバッグ', zh: '我的购物袋'
    },
    'My Heritage Orders': {
      hi: 'मेरे विरासत ऑर्डर', te: 'నా వారసత్వ ఆర్డర్లు', ta: 'என் பாரம்பரிய ஆர்டர்கள்', bn: 'আমার অর্ডার',
      es: 'Mis Pedidos', fr: 'Mes Commandes', de: 'Meine Bestellungen', ar: 'طلباتي', ja: '注文履歴', zh: '我的订单'
    },
    'Connected Heritage Value Chain': {
      hi: 'जुड़ी हुई विरासत मूल्य श्रृंखला', te: 'అనుసంధానమైన వారసత్వ విలువ గొలుసు', ta: 'இணைக்கப்பட்ட பாரம்பரிய மதிப்புச் சங்கிலி',
      bn: 'সংযুক্ত ঐতিহ্য মূল্য শৃঙ্খল', mr: 'जोडलेली वारसा मूल्य साखळी', gu: 'જોડાયેલ વારસા મૂલ્ય શૃંખલા',
      es: 'Cadena de Valor Artesanal Conectada', fr: 'Chaîne de Valeur Connectée', de: 'Vernetzte Handwerkskette',
      ar: 'سلسلة القيمة التراثية المتصلة', ja: '連携された伝統工芸バリューチェーン', zh: '互联传统工艺价值链'
    }
  };

  let transCache = {};
  let cachePurged = false;
  try {
    global.localStorage.removeItem('kalasetu_i18n_cache_v1');
    const raw = global.localStorage.getItem(CACHE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) || {};
      Object.keys(parsed).forEach((langKey) => {
        const bucket = parsed[langKey];
        if (bucket && typeof bucket === 'object') {
          const cleanBucket = {};
          Object.entries(bucket).forEach(([k, v]) => {
            if (typeof v === 'string' && !/KS_SEP/i.test(v)) {
              cleanBucket[k] = v;
            } else {
              cachePurged = true;
            }
          });
          transCache[langKey] = cleanBucket;
        }
      });
      if (cachePurged) {
        global.localStorage.setItem(CACHE_KEY, JSON.stringify(transCache));
      }
    }
  } catch (e) {
    transCache = {};
  }

  let currentLang = 'en';
  try {
    const savedLang = global.localStorage.getItem('kalasetu_ui_lang');
    if (savedLang && KS.LANGUAGES.some((l) => l.code === savedLang)) {
      currentLang = savedLang;
    }
  } catch (e) {}

  function saveCache() {
    try {
      global.localStorage.setItem(CACHE_KEY, JSON.stringify(transCache));
    } catch (e) {}
  }

  function getLangDef(code) {
    return KS.LANGUAGES.find((l) => l.code === code) || KS.LANGUAGES[0];
  }

  function lookupLocal(text, lang) {
    if (!text || lang === 'en') return text;
    const trimmed = text.trim();
    if (!trimmed) return text;
    if (PHRASES[trimmed] && PHRASES[trimmed][lang]) {
      return text.replace(trimmed, PHRASES[trimmed][lang]);
    }
    const cacheBucket = transCache[lang];
    if (cacheBucket && cacheBucket[trimmed]) {
      return text.replace(trimmed, cacheBucket[trimmed]);
    }
    return null;
  }

  const pendingQueue = new Map();
  let flushTimer = null;

  async function fetchTranslation(text, targetLang, sourceLang = 'en') {
    const clean = text.trim();
    if (!clean || targetLang === sourceLang) return text;
    if (sourceLang === 'en' || sourceLang === 'auto') {
      const localHit = lookupLocal(clean, targetLang);
      if (localHit) return localHit;
    }

    try {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 4500);
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=${encodeURIComponent(sourceLang)}&tl=${encodeURIComponent(targetLang)}&dt=t&q=${encodeURIComponent(clean)}`;
      const res = await fetch(url, { signal: ctrl.signal });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && Array.isArray(data[0])) {
          const translated = data[0].map((part) => (Array.isArray(part) ? part[0] : '')).join('');
          if (translated && !/KS_SEP/i.test(translated)) {
            if (!transCache[targetLang]) transCache[targetLang] = {};
            transCache[targetLang][clean] = translated;
            saveCache();
            return translated;
          }
        }
      }
    } catch (e) {
      // Network unavailable or blocked: graceful offline fallback
    }
    return clean;
  }

  async function flushPendingNodes(lang) {
    if (lang === 'en' || pendingQueue.size === 0) return;
    const entries = Array.from(pendingQueue.entries()).slice(0, 24);
    entries.forEach(([key]) => pendingQueue.delete(key));

    let cursor = 0;
    const concurrency = 5;
    async function worker() {
      while (cursor < entries.length && currentLang === lang) {
        const [orig, targets] = entries[cursor++];
        const tr = await fetchTranslation(orig, lang, 'en');
        if (tr && !/KS_SEP/i.test(tr) && currentLang === lang) {
          targets.forEach((item) => {
            if (item.kind === 'text' && item.node.isConnected) {
              item.node.nodeValue = item.raw.replace(orig, tr);
            } else if (item.kind === 'attr' && item.el.isConnected) {
              item.el.setAttribute(item.attr, tr);
            }
          });
        }
      }
    }

    await Promise.all(Array.from({ length: Math.min(concurrency, entries.length) }, worker));

    if (pendingQueue.size > 0 && currentLang === lang) {
      setTimeout(() => flushPendingNodes(lang), 60);
    }
  }

  function queueTranslation(orig, item, lang) {
    if (!orig || orig.length < 2 || /^[\d₹$€¥£.,+\-%•:\/#\s]+$/.test(orig)) return;
    if (!pendingQueue.has(orig)) pendingQueue.set(orig, []);
    pendingQueue.get(orig).push(item);
    clearTimeout(flushTimer);
    flushTimer = setTimeout(() => flushPendingNodes(lang), 30);
  }

  function walkAndTranslate(root, lang) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode: (node) => {
        const parent = node.parentElement;
        if (!parent) return NodeFilter.FILTER_REJECT;
        const tag = parent.tagName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA') {
          return NodeFilter.FILTER_REJECT;
        }
        if (parent.closest('[data-no-i18n="true"]') || parent.closest('.no-i18n')) {
          return NodeFilter.FILTER_REJECT;
        }
        if (tag === 'OPTION' && parent.closest('[data-no-i18n-options="true"]')) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);

    nodes.forEach((node) => {
      if (node.__ksOrig === undefined) {
        node.__ksOrig = node.nodeValue;
      }
      const raw = node.__ksOrig;
      const trimmed = raw.trim();
      if (!trimmed) return;

      if (lang === 'en') {
        if (node.nodeValue !== raw) node.nodeValue = raw;
        return;
      }

      const hit = lookupLocal(raw, lang);
      if (hit) {
        node.nodeValue = hit;
      } else {
        queueTranslation(trimmed, { kind: 'text', node, raw }, lang);
      }
    });

    // Translate placeholders, titles, aria-labels
    root.querySelectorAll('[placeholder], [title], [aria-label]').forEach((el) => {
      if (el.closest('[data-no-i18n="true"]')) return;
      ['placeholder', 'title', 'aria-label'].forEach((attr) => {
        const val = el.getAttribute(attr);
        if (!val) return;
        const origKey = `data-ks-orig-${attr}`;
        if (!el.hasAttribute(origKey)) {
          el.setAttribute(origKey, val);
        }
        const orig = el.getAttribute(origKey);
        if (lang === 'en') {
          el.setAttribute(attr, orig);
          return;
        }
        const hit = lookupLocal(orig, lang);
        if (hit) {
          el.setAttribute(attr, hit.trim());
        } else {
          queueTranslation(orig.trim(), { kind: 'attr', el, attr }, lang);
        }
      });
    });
  }

  KS.i18n = {
    getLang: () => currentLang,
    getLangDef: (code) => getLangDef(code || currentLang),
    setLang: (code) => {
      if (!KS.LANGUAGES.some((l) => l.code === code)) return;
      currentLang = code;
      try {
        global.localStorage.setItem('kalasetu_ui_lang', code);
      } catch (e) {}
      pendingQueue.clear();
      KS.i18n.applyToDOM();
    },
    t: (text) => {
      const hit = lookupLocal(text, currentLang);
      return hit || text;
    },
    translateText: (text, targetLang, sourceLang = 'auto') => fetchTranslation(text, targetLang || currentLang, sourceLang),
    applyToDOM: (langOverride) => {
      const lang = langOverride || currentLang;
      const def = getLangDef(lang);
      document.documentElement.lang = def.code;
      document.documentElement.dir = def.rtl ? 'rtl' : 'ltr';
      ['app-root', 'modal-root', 'voice-assistant-root', 'ai-assistant-root', 'toast-root'].forEach((id) => {
        walkAndTranslate(document.getElementById(id), lang);
      });
    },
    renderLangSelector: (id = 'ks-lang-select') => {
      const groups = ['National / Global', 'National', 'Regional (India)', 'International'];
      return `
        <div class="lang-picker-wrap" title="Select website language (Regional, National, International)">
          <span class="text-amber" style="display:inline-flex;">${KS.icons.globe()}</span>
          <select id="${id}" class="lang-select" data-no-i18n-options="true" aria-label="Website Language">
            ${groups.map((grp) => `
              <optgroup label="${grp}">
                ${KS.LANGUAGES.filter((l) => l.group === grp).map((l) => `
                  <option value="${l.code}" ${l.code === currentLang ? 'selected' : ''}>${KS.esc(l.native)} (${KS.esc(l.name)})</option>
                `).join('')}
              </optgroup>
            `).join('')}
          </select>
        </div>
      `;
    }
  };
})(window);
